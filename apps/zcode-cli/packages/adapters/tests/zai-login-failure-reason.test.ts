import { describe, expect, it } from "vitest";
import type { HttpClientPort, HttpClientRequest, HttpClientResponse } from "@zcode/contracts";
import {
  CodingPlanApiKeyError,
  exchangeZaiBusinessToken,
} from "../src/auth/coding-plan-api-key.js";

const LOGIN_URL = "https://api.z.ai/api/auth/z/login";
const OAUTH_TOKEN = "raw-oauth-token";

class SingleResponseHttpClient implements HttpClientPort {
  readonly requests: HttpClientRequest[] = [];

  constructor(private readonly response: HttpClientResponse) {}

  async request(request: HttpClientRequest): Promise<HttpClientResponse> {
    this.requests.push(request);
    return this.response;
  }
}

function loginResponse(status: number, body: string): HttpClientResponse {
  const encoded = new TextEncoder().encode(body);
  return {
    body: encoded,
    bytes: encoded.byteLength,
    durationMs: 1,
    headers: { "content-type": "application/json" },
    status,
    statusText: status === 200 ? "OK" : "Error",
    url: LOGIN_URL,
  };
}

function envelopeResponse(status: number, envelope: unknown): HttpClientResponse {
  return loginResponse(status, JSON.stringify(envelope));
}

/** 让换证被拒绝，返回调用方实际拿到的错误与它发出的请求。 */
async function rejectedLogin(response: HttpClientResponse): Promise<{
  error: CodingPlanApiKeyError;
  request: HttpClientRequest;
}> {
  const httpClient = new SingleResponseHttpClient(response);
  const reason: unknown = await exchangeZaiBusinessToken(httpClient, OAUTH_TOKEN).catch(
    (error: unknown) => error,
  );
  expect(reason).toBeInstanceOf(CodingPlanApiKeyError);
  expect(httpClient.requests).toHaveLength(1);
  return { error: reason as CodingPlanApiKeyError, request: httpClient.requests[0] };
}

// fork patch（issue #50）：登录换证被 z.ai 拒绝时，错误必须带结构化原因（HTTP 状态 +
// envelope 的 code/msg），否则终端用户只看到 project_token_login_failed，分不清过期、
// 风控还是服务故障。只取这两个字段，绝不带 Token、请求体或完整响应正文。
describe("Z.AI login failure reason (issue #50)", () => {
  it("keeps the envelope code and msg when the login exchange is rejected", async () => {
    const { error, request } = await rejectedLogin(
      envelopeResponse(200, { code: 1002, msg: "login expired" }),
    );

    expect(error.message).toBe("project_token_login_failed");
    expect(error.name).toBe("CodingPlanApiKeyError");
    expect(error.loginFailure).toEqual({ code: "1002", msg: "login expired" });
    expect(request.url).toBe(LOGIN_URL);
    expect(request.method).toBe("POST");
    expect(JSON.parse(new TextDecoder().decode(request.body))).toEqual({ token: OAUTH_TOKEN });
  });

  it("keeps the HTTP status together with the envelope on a non-2xx rejection", async () => {
    const { error } = await rejectedLogin(
      envelopeResponse(403, { code: "1003", msg: "token denied" }),
    );

    expect(error.loginFailure).toEqual({ code: "1003", httpStatus: 403, msg: "token denied" });
  });

  it("keeps only the HTTP status when a rejection has no readable envelope", async () => {
    for (const response of [
      loginResponse(401, "<html>denied</html>"),
      loginResponse(401, ""),
      envelopeResponse(401, "not-an-object"),
      envelopeResponse(401, { data: { access_token: "unused" } }),
    ]) {
      const { error } = await rejectedLogin(response);
      expect(error.message).toBe("project_token_login_failed");
      expect(error.loginFailure).toEqual({ httpStatus: 401 });
    }
  });

  it("reports a transient upstream status by its HTTP status only", async () => {
    const { error: unavailable } = await rejectedLogin(
      envelopeResponse(503, { code: 500, msg: "upstream unavailable" }),
    );
    expect(unavailable.loginFailure).toEqual({ httpStatus: 503 });

    const { error: throttled } = await rejectedLogin(
      envelopeResponse(429, { code: "429", msg: "slow down" }),
    );
    expect(throttled.loginFailure).toEqual({ httpStatus: 429 });
  });

  it("never carries the token or any other response field into the error", async () => {
    const privateBusinessToken = "private-business-token";
    const { error } = await rejectedLogin(
      envelopeResponse(200, {
        code: "1004",
        data: { access_token: privateBusinessToken },
        msg: "credential rejected",
        success: false,
        traceId: "private-trace-id",
      }),
    );

    expect(error.loginFailure).toEqual({ code: "1004", msg: "credential rejected" });
    expect(error).not.toHaveProperty("cause");
    const visible = [error.message, error.stack ?? "", JSON.stringify(error)].join("\n");
    for (const secret of [OAUTH_TOKEN, privateBusinessToken, "private-trace-id", "access_token"]) {
      expect(visible).not.toContain(secret);
    }
  });

  it("bounds and flattens the reason so it cannot break a log line or a terminal", async () => {
    const { error } = await rejectedLogin(
      envelopeResponse(200, {
        code: "9".repeat(300),
        msg: `denied\u001b[31m${"\n"}again\u0000${"x".repeat(300)}`,
      }),
    );

    expect(error.loginFailure?.code).toBe("9".repeat(64));
    // 18 个可见字符 + 一个控制字符序列折叠成 3 个空格，其余被截到 200 上限。
    expect(error.loginFailure?.msg).toBe(`denied [31m again ${"x".repeat(182)}`);
    expect(JSON.stringify(error.loginFailure)).not.toMatch(/\\u00(?:1b|0a|00)/u);
  });

  it("drops reason fields that are not a usable string or number", async () => {
    for (const envelope of [
      { code: { nested: "object" }, msg: ["not", "a", "string"] },
      { code: null, msg: null },
      { code: "   ", msg: "" },
      {},
    ]) {
      const { error } = await rejectedLogin(envelopeResponse(200, envelope));
      expect(error.message).toBe("project_token_login_failed");
      expect(error.loginFailure).toEqual({});
    }
  });
});
