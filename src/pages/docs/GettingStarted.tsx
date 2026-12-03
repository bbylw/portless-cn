import { CodeBlock } from "../../components/CodeBlock";
import { ArchitectureDiagram } from "../../components/ArchitectureDiagram";
import { DocSection, DocP, DocList, InlineCode, Callout, DocTable } from "../../components/docs/DocPrimitives";
import { installCommands, requirements } from "../../data";

export function GettingStarted() {
  return (
    <div className="space-y-10">
      <DocSection id="install" title="安装">
        <DocP>全局安装可获得一致体验，也可以按项目安装并在团队内锁定版本。</DocP>
        <div className="grid gap-3 sm:grid-cols-2">
          {installCommands.map((item, index) => (
            <div key={item.cmd} className="rounded-xl border border-white/10 bg-white/3 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-white">{item.label}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${index === 0 ? "bg-emerald-500 text-black" : "bg-white/10 text-zinc-400"}`}>
                  {index === 0 ? "推荐" : "可选"}
                </span>
              </div>
              <div className="mt-3">
                <CodeBlock code={item.cmd} />
              </div>
            </div>
          ))}
        </div>
        <Callout>
          portless 仍处于 1.0 之前版本。请通过 <InlineCode>npm install -D portless</InlineCode>（由 lockfile 锁定）或在{" "}
          <InlineCode>.tool-versions</InlineCode> 等版本管理器配置中固定版本，以便团队成员使用同一版本；状态目录格式可能在版本之间变化，遇到异常可重新运行{" "}
          <InlineCode>portless trust</InlineCode>。
        </Callout>
      </DocSection>

      <DocSection id="run-your-app" title="运行你的应用">
        <CodeBlock code={`portless myapp next dev\n# -> https://myapp.localhost`} />
        <DocP>
          默认启用 HTTPS（带 HTTP/2）。首次运行时，portless 会生成一个本地 CA、信任它，并绑定 443 端口（在 macOS/Linux
          上通过 sudo 自动提权）。使用 <InlineCode>--no-tls</InlineCode> 则使用纯 HTTP。
        </DocP>
        <DocP>
          代理在你运行应用时自动启动，并通过 <InlineCode>PORT</InlineCode> 环境变量分配一个随机端口（4000–4999）。大多数框架（Next.js、Express、Nuxt
          等）会自动读取该变量。
        </DocP>
        <DocP>
          如果被包装的命令会自我守护（进程退出，但它启动的服务器仍在已分配的端口上监听），portless 会让路由继续指向该服务器并打印其 PID。服务器停止时，路由随之移除。
        </DocP>
        <DocP>
          自动启动时，portless 仅在代理意外退出后复用已保存的端口、TLS、TLD 与 LAN 设置。正常执行{" "}
          <InlineCode>portless proxy stop</InlineCode> 会清除它们，但非特权代理会保留非特权模式及其 HTTPS 选择，供自动启动与裸{" "}
          <InlineCode>proxy start</InlineCode> 复用。显式标志与环境变量（<InlineCode>PORTLESS_PORT</InlineCode>、
          <InlineCode>PORTLESS_HTTPS</InlineCode> 等）始终优先。
        </DocP>
        <DocP>
          使用 <InlineCode>--quiet</InlineCode> 或 <InlineCode>PORTLESS_QUIET=1</InlineCode> 可隐藏启动状态行（横幅、代理运行状态、名称、主机名、前缀、端口与{" "}
          <InlineCode>Running:</InlineCode> 行），同时保留应用 URL、警告、错误、代理启动输出与 monorepo URL 表格。当被包装的运行时（如 Elixir、Phoenix、Erlang）自带交互式 stdin 处理器时，使用{" "}
          <InlineCode>--no-stdin</InlineCode> 分离 stdin。重复 <InlineCode>--name</InlineCode> 可让单个开发服务器同时绑定多个主机名（第一个名称设置{" "}
          <InlineCode>PORTLESS_URL</InlineCode> 并承接隧道）。
        </DocP>
        <DocP>
          portless 将按用户状态存储在 <InlineCode>~/.portless</InlineCode>。当代理以 sudo 运行时，它会从调用用户的 home
          目录解析此路径，使代理与非特权应用进程共享同一套路由注册。
        </DocP>
        <Callout tone="violet">
          在非交互式环境（无 TTY，或 <InlineCode>CI=1</InlineCode>）中，portless 会以描述性错误退出而不是弹出提示，因此 turborepo 和 CI
          脚本等任务运行器会以清晰的信息尽早失败。
        </Callout>
      </DocSection>

      <DocSection id="framework-flags" title="框架参数注入">
        <DocP>
          对于忽略 <InlineCode>PORT</InlineCode> 的框架（Vite、VitePlus、VitePress、Vinext、Astro、React Router、Angular、Expo、React Native、
          Wrangler），portless 会自动注入正确的 <InlineCode>--port</InlineCode> 参数，并在需要时同时注入匹配的 <InlineCode>--host</InlineCode> 参数（
          Wrangler 为 <InlineCode>--ip</InlineCode>，且 <InlineCode>wrangler dev</InlineCode> 还会额外获得 <InlineCode>--inspector-port 0</InlineCode>{" "}
          以避免并行 worktree 在 9229 端口冲突，除非已显式配置）。
        </DocP>
        <DocList>
          <li>
            注入会穿透以框架或已知运行器（<InlineCode>bun</InlineCode>、<InlineCode>bunx</InlineCode>、<InlineCode>npx</InlineCode>、
            <InlineCode>pnpx</InlineCode>、<InlineCode>yarn</InlineCode>、<InlineCode>pnpm</InlineCode>、<InlineCode>npm</InlineCode>）开头的 package 脚本，因此{" "}
            <InlineCode>bun vite dev</InlineCode>、<InlineCode>bun --bun vite dev</InlineCode> 与 <InlineCode>bun run --bun dev</InlineCode> 都能获得参数。
          </li>
          <li>
            只有框架的服务端命令会获得这些参数（<InlineCode>dev</InlineCode>、<InlineCode>serve</InlineCode>、<InlineCode>preview</InlineCode>、
            <InlineCode>start</InlineCode>、裸 <InlineCode>vite</InlineCode> 或 <InlineCode>vite [root]</InlineCode>）；<InlineCode>vinext dev</InlineCode>{" "}
            获得 <InlineCode>--port</InlineCode> 与 <InlineCode>--host</InlineCode>，<InlineCode>vinext start</InlineCode> 获得 <InlineCode>--port</InlineCode> 与{" "}
            <InlineCode>--hostname</InlineCode>。
          </li>
          <li>
            不提供服务的命令（如 <InlineCode>vite build</InlineCode>、<InlineCode>vite optimize</InlineCode>、<InlineCode>vp test</InlineCode>、
            <InlineCode>astro check</InlineCode>、<InlineCode>vinext build</InlineCode>）会拒绝这些参数并原样保留。
          </li>
          <li>
            Expo 的连接模式（<InlineCode>--localhost</InlineCode>、<InlineCode>--lan</InlineCode>、<InlineCode>--tunnel</InlineCode>）会被保留，同时仍然注入所分配的端口。
            对 <InlineCode>bun --bun</InlineCode>（或 <InlineCode>-b</InlineCode>），portless 会在子进程环境中省略 <InlineCode>HOST</InlineCode> 以避免破坏 Next.js Fast Refresh。
          </li>
        </DocList>
        <DocP>
          命令参数支持 <InlineCode>{"{PORT}"}</InlineCode>、<InlineCode>{"{HOST}"}</InlineCode> 与 <InlineCode>{"{PORTLESS_URL}"}</InlineCode> 占位符（例如{" "}
          <InlineCode>portless run my-server --port {"{PORT}"} --host {"{HOST}"}</InlineCode>），在框架参数注入前展开且不禁用其余自动注入。若工具读取不同的环境变量名，可用{" "}
          <InlineCode>--port-var</InlineCode> 与 <InlineCode>--host-var</InlineCode>（如 Laravel 的 <InlineCode>SERVER_PORT</InlineCode> /{" "}
          <InlineCode>SERVER_HOST</InlineCode>）重命名。
        </DocP>
        <DocP>
          当附加参数对其无效时（复合命令 <InlineCode>&&</InlineCode>/<InlineCode>|</InlineCode>/<InlineCode>;</InlineCode>、尾部 <InlineCode>#</InlineCode> 注释、自带{" "}
          <InlineCode>--</InlineCode>、环境前缀、委派脚本，或通过 <InlineCode>sh -c</InlineCode> 包装的命令），portless 会保留脚本原样。此时请使用{" "}
          <InlineCode>{"{PORT}"}</InlineCode> 占位符，或在 macOS/Linux 上用单引号配合 <InlineCode>sh -c</InlineCode> 让子 shell 展开 <InlineCode>$PORT</InlineCode>。
        </DocP>
        <DocP>
          在使用 Turbo 的 workspace 根目录，Turbo 会自行启动每个包脚本，因此 portless 只设置 <InlineCode>PORT</InlineCode> 和{" "}
          <InlineCode>HOST</InlineCode>，不注入参数。请在框架配置中读取它们（例如 Vite 从 <InlineCode>process.env</InlineCode> 设置{" "}
          <InlineCode>server.port</InlineCode> 与 <InlineCode>server.host</InlineCode>），或在根目录的 portless 配置中设置{" "}
          <InlineCode>"turbo": false</InlineCode>，让 portless 启动应用并注入参数。
        </DocP>
      </DocSection>

      <DocSection id="how-it-works" title="工作原理">
        <DocP>一个 HTTPS 代理监听固定端口，应用运行在随机分配的本机端口上，代理按主机名把请求转发到对应应用。</DocP>
        <ArchitectureDiagram />
        <DocList>
          <li>
            <strong className="font-medium text-zinc-200">启动代理</strong>：在你运行应用时自动启动，或用 <InlineCode>portless proxy start</InlineCode> 显式启动。
          </li>
          <li>
            <strong className="font-medium text-zinc-200">运行应用</strong>：
            <InlineCode>portless &lt;name&gt; &lt;command&gt;</InlineCode> 分配一个空闲端口并向代理注册。
          </li>
          <li>
            <strong className="font-medium text-zinc-200">通过 URL 访问</strong>：<InlineCode>https://&lt;name&gt;.localhost</InlineCode> 经由代理路由到你的应用。
          </li>
        </DocList>
        <DocP>
          在 LAN 模式之外，代理及其 HTTP 重定向监听器仅绑定到 IPv4 和 IPv6 回环地址 <InlineCode>127.0.0.1</InlineCode> 和{" "}
          <InlineCode>::1</InlineCode>。它们不接受通过 LAN、VPN 或其他网络接口的连入。
        </DocP>
        <DocP>
          portless 把自身的状态行写到 stderr，因此 stdout 只包含你应用的输出。非空的 <InlineCode>NO_COLOR</InlineCode> 会禁用颜色；
          <InlineCode>FORCE_COLOR=0</InlineCode> 禁用颜色，<InlineCode>FORCE_COLOR=1</InlineCode> 强制启用。
        </DocP>
      </DocSection>

      <DocSection id="requirements" title="系统需求">
        <DocTable
          columns={["依赖", "要求"]}
          rows={requirements.map((item) => [
            <span key={item.label} className="font-medium text-zinc-200">{item.label}</span>,
            item.value || "支持",
          ])}
        />
      </DocSection>
    </div>
  );
}
