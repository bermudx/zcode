import { writeFile } from "node:fs/promises";
import type { Logger } from "@zcode/contracts";
import { appServerInfoSchema } from "@zcode/shared";
import type { NodeReplBrowserBroker } from "../app/node-repl-browser-broker.js";
import type { ZCodeProcessResourceSampler } from "../process-resource-sampler.js";
import type { ZCodeProtocolAgentServer } from "./server.js";
import type { ZCodeProtocolNdjsonConnection } from "./transport.js";

/**
 * 单一共享 core 在入口层的进程级归属物：socket 自登记，以及「每条连接一个协议 server」
 * 模型下的收尾面。从 zcode-protocol-entrypoint.ts 原样搬出，只为把该文件收回
 * max-lines 上限内；无行为变化、无新 owner：登记与收尾仍由入口在原来的启动 / 关闭
 * 路径上调用。连接池、detach 与收养判定留在入口。
 */

/** 断线 server 兜底回收的扫描节拍；判定条件（无活 turn、无 pending 反向请求）在 server.isReapable。 */
export const DETACHED_SERVER_SWEEP_INTERVAL_MS = 30_000;

/** socket 监听模式下一条已接入连接的全部归属物：协议 server 是该连接的会话 owner。 */
export interface AttachedProtocolConnection {
  broker?: NodeReplBrowserBroker;
  connection: ZCodeProtocolNdjsonConnection;
  sampler?: ZCodeProcessResourceSampler;
  server: ZCodeProtocolAgentServer;
}

/**
 * 自登记：bind 成功的进程才是 socket 的唯一 owner，.pid/.info 只能由它在
 * listen 后写入；客户端侧写入在并发恢复/双 spawn 竞争下会把死进程登记成
 * owner（实测踩坑：.pid 指向已退出进程，真 listener 无登记）。单一 core
 * 下无条件登记：任何 socket 模式 bind（服务管理器拉起或手动
 * `zcode app-server --socket`）都写 scope:"user"——它只记录数据/共享
 * 范围（一个 core 服务整个用户），不断言监督关系；进程归谁管只能由
 * cgroup/service manager 事实证明，操作者读登记文件时同理对待。
 * workspace 身份只在会话级协议参数里，不再从 spawn env 取（env 里本来也没有）。
 * 登记失败只告警：socket 已在监听，登记文件不是接入的前置条件。
 */
export async function registerSharedCoreSocket(input: {
  logger: Logger;
  socketPath: string;
  version?: string;
}): Promise<void> {
  try {
    await writeFile(`${input.socketPath}.pid`, `${process.pid}\n`, "utf8");
    await writeFile(
      `${input.socketPath}.info`,
      `${JSON.stringify(
        appServerInfoSchema.parse({
          version: input.version ?? "0.0.0",
          scope: "user",
          socketPath: input.socketPath,
          startedAt: new Date().toISOString(),
        }),
      )}\n`,
      "utf8",
    );
  } catch (error) {
    input.logger.warn("ZCode Protocol socket self-registration failed", {
      errorType: error instanceof Error ? error.name : typeof error,
      event: "zcode_protocol.socket.self_register.failed",
      module: "bootstrap.zcode_protocol",
    });
  }
}

/**
 * 进程持有多个 per-connection server（stdio 一条、socket 每条连接一个）时，交给
 * cleanupProtocolRuntime 的 server 收尾面：对全部 owner 逐个释放投影、并发 shutdown。
 */
export function createOwnedServersCleanupSurface(
  ownedServers: Set<ZCodeProtocolAgentServer>,
): Pick<ZCodeProtocolAgentServer, "shutdown" | "disposeProjections"> {
  return {
    disposeProjections: () => {
      for (const server of ownedServers) {
        try {
          server.disposeProjections();
        } catch {
          /* 清理兜底：单个 owner 的投影释放失败不阻塞其余资源回收 */
        }
      }
    },
    shutdown: async () => {
      await Promise.allSettled([...ownedServers].map((server) => server.shutdown()));
    },
  };
}
