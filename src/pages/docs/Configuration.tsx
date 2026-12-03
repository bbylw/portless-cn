import { CodeBlock } from "../../components/CodeBlock";
import { DocSection, DocP, DocList, InlineCode, Callout, DocTable, ExtLink } from "../../components/docs/DocPrimitives";
import { configFields } from "../../data";

export function Configuration() {
  return (
    <div className="space-y-10">
      <DocSection id="portless-json" title="portless.json">
        <DocP>
          裸 <InlineCode>portless</InlineCode> 开箱即用。它通过代理运行 <InlineCode>package.json</InlineCode> 中的 <InlineCode>"dev"</InlineCode>{" "}
          脚本，从包名、git 根目录或目录推断应用名称：
        </DocP>
        <CodeBlock code={`portless        # -> 运行 "dev" 脚本，https://<project>.localhost`} />
        <DocP>使用可选的 portless.json 覆盖默认值：</DocP>
        <CodeBlock label="portless.json" code={`{ "name": "myapp" }`} />
        <CodeBlock code={`portless        # -> 运行 "dev" 脚本，https://myapp.localhost`} />
        <DocP>
          在每个项目目录中，portless 会按顺序查找 <InlineCode>portless.json</InlineCode>、<InlineCode>.config/portless.json</InlineCode> 与{" "}
          <InlineCode>package.json</InlineCode> 的 <InlineCode>"portless"</InlineCode> 键，使用第一个可用的配置源（仅当独立配置文件不存在时才继续查找；文件无效或不可读会直接失败）。即使配置位于{" "}
          <InlineCode>.config</InlineCode> 中，<InlineCode>apps</InlineCode> 路径仍相对于项目目录。
        </DocP>
        <DocP>
          脚本默认为 <InlineCode>"dev"</InlineCode>。若配置中未设置名称，则从 <InlineCode>package.json</InlineCode> 推断。只有{" "}
          <InlineCode>worktree</InlineCode> 选项会从 workspace 根目录继承到包目录；<InlineCode>name</InlineCode>、
          <InlineCode>script</InlineCode>、<InlineCode>appPort</InlineCode>、<InlineCode>portVar</InlineCode>、<InlineCode>hostVar</InlineCode> 和{" "}
          <InlineCode>proxy</InlineCode> 只作用于当前目录。
        </DocP>
      </DocSection>

      <DocSection id="config-fields" title="配置字段">
        <DocTable
          columns={["字段", "类型", "默认值", "说明"]}
          rows={configFields.map((field) => [
            <InlineCode key={field.field}>{field.field}</InlineCode>,
            <span key={`${field.field}-type`} className="font-mono text-violet-300">{field.type}</span>,
            <span key={`${field.field}-def`} className="font-mono text-zinc-500">{field.def || "—"}</span>,
            field.desc,
          ])}
        />
      </DocSection>

      <DocSection id="worktree-hostnames" title="Worktree 主机名">
        <DocP>
          在已链接的 worktree 中，<InlineCode>worktree.prefix</InlineCode> 选择标签风格：<InlineCode>last-segment</InlineCode>
          （默认）使用分支的最后一个 <InlineCode>/</InlineCode> 段，<InlineCode>branch</InlineCode> 保留整个分支，因此{" "}
          <InlineCode>team-a/login</InlineCode> 会变成 <InlineCode>team-a-login</InlineCode>。<InlineCode>portless run --prefix</InlineCode> 或{" "}
          <InlineCode>PORTLESS_PREFIX</InlineCode> 可直接设置标签，覆盖 <InlineCode>worktree.prefix</InlineCode>，并且在 worktree 之外也能使用；
          <InlineCode>""</InlineCode> 会移除标签。重复 <InlineCode>--name</InlineCode> 可让单个开发服务器同时绑定多个主机名，每个名称都应用相同的 worktree 布局。
        </DocP>
        <DocP>存在 worktree 标签时，portless 按以下优先级决定主机名布局：</DocP>
        <DocList>
          <li>
            <InlineCode>worktree.hostnameTemplate</InlineCode>：替换整个主机名，必须包含 <InlineCode>{"{worktree}"}</InlineCode>，可选{" "}
            <InlineCode>{"{name}"}</InlineCode>（例如 <InlineCode>tenant.{"{worktree}"}-{"{name}"}</InlineCode>）。超过 63 字符的标签会用稳定哈希缩短。
          </li>
          <li>
            <InlineCode>worktree.flat: true</InlineCode>：将 worktree 标签与所有名称标签合并为单个 DNS 标签（例如 <InlineCode>fix-ui</InlineCode> 与{" "}
            <InlineCode>api.myapp</InlineCode> 变为 <InlineCode>fix-ui-api-myapp</InlineCode>）。
          </li>
          <li>
            <InlineCode>worktree.base</InlineCode>：将 worktree 标签插入到匹配的 DNS 后缀之前（例如 <InlineCode>"base": "myapp"</InlineCode> 使{" "}
            <InlineCode>api.myapp</InlineCode> 变为 <InlineCode>api.fix-ui.myapp</InlineCode>）。
          </li>
          <li>
            默认布局：将 worktree 标签作为前缀（<InlineCode>api.myapp</InlineCode> 变为 <InlineCode>fix-ui.api.myapp</InlineCode>）。
          </li>
        </DocList>
        <DocP>
          <InlineCode>--no-worktree</InlineCode> 优先于 <InlineCode>--prefix</InlineCode> 与 <InlineCode>PORTLESS_PREFIX</InlineCode>：在裸模式与{" "}
          <InlineCode>run</InlineCode> 模式下跳过 worktree 命名（保留其余启动配置），在 <InlineCode>portless get</InlineCode> 中同时跳过配置加载与命名。
          <InlineCode>portless get</InlineCode> 从当前目录读取 worktree 配置，而不是从所命名服务的包读取，因此请 <InlineCode>cd</InlineCode> 到对应包以使用其单应用选项。
        </DocP>
        <CodeBlock
          label="portless.json"
          code={`{\n  "worktree": {\n    "prefix": "branch",\n    "hostnameTemplate": "tenant.{worktree}-{name}"\n  }\n}`}
        />
        <Callout tone="amber">
          重复的被代理主机名会在任何应用启动前失败。请使用唯一的应用名，或在启用 worktree 模板时包含{" "}
          <InlineCode>{"{name}"}</InlineCode>。
        </Callout>
      </DocSection>

      <DocSection id="package-json-key" title="package.json 中的配置">
        <DocP>
          除了单独的 <InlineCode>portless.json</InlineCode>，你也可以向 <InlineCode>package.json</InlineCode> 添加{" "}
          <InlineCode>"portless"</InlineCode> 键。字符串值是设置名称的简写：
        </DocP>
        <CodeBlock
          label="package.json"
          code={`{\n  "name": "@myorg/web",\n  "portless": "myapp"\n}`}
        />
        <DocP>
          对象形式支持所有单应用字段（<InlineCode>name</InlineCode>、<InlineCode>script</InlineCode>、<InlineCode>appPort</InlineCode>、
          <InlineCode>portVar</InlineCode>、<InlineCode>hostVar</InlineCode>、<InlineCode>proxy</InlineCode>、<InlineCode>worktree</InlineCode>）：
        </DocP>
        <CodeBlock
          label="package.json"
          code={`{\n  "name": "@myorg/web",\n  "portless": {\n    "name": "myapp",\n    "script": "dev:app"\n  }\n}`}
        />
        <Callout tone="emerald">
          仅当同一目录不存在 <InlineCode>portless.json</InlineCode> 与 <InlineCode>.config/portless.json</InlineCode> 时，portless 才会读取{" "}
          <InlineCode>package.json</InlineCode> 中的 <InlineCode>"portless"</InlineCode> 键。从 workspace 根目录运行时，包自身的配置优先于根配置{" "}
          <InlineCode>apps</InlineCode> 中的条目，CLI 标志则覆盖两者。
        </Callout>
        <DocP>你也可以继续在 package.json 脚本中直接使用 portless：</DocP>
        <CodeBlock
          label="package.json"
          code={`{\n  "scripts": {\n    "dev": "portless run next dev"\n  }\n}`}
        />
        <DocP>
          配合 <InlineCode>portless.json</InlineCode>，可简化脚本本身，然后运行 <InlineCode>portless</InlineCode> 或{" "}
          <InlineCode>portless run</InlineCode> 经由代理访问：
        </DocP>
        <CodeBlock label="package.json" code={`{\n  "scripts": {\n    "dev": "next dev"\n  }\n}`} />
        <Callout>
          按下 Ctrl+C 时，portless 会转发中断信号并等待命令的进程树退出。再次按下 Ctrl+C 会转发另一次中断。剩余的子进程会在短暂的宽限期后被终止。
        </Callout>
      </DocSection>

      <DocSection id="precedence" title="配置优先级">
        <DocP>最接近的配置优先，类似 Prettier 与 ESLint（包配置按 <InlineCode>portless.json</InlineCode> &gt; <InlineCode>.config/portless.json</InlineCode> &gt; <InlineCode>package.json</InlineCode> <InlineCode>"portless"</InlineCode> 键解析）：</DocP>
        <DocList>
          <li>
            <InlineCode>name</InlineCode>：CLI <InlineCode>--name</InlineCode> 标志 &gt; 包配置 &gt; 根 <InlineCode>portless.json</InlineCode> 的{" "}
            <InlineCode>apps</InlineCode> 条目 &gt; <InlineCode>package.json</InlineCode> 推断。
          </li>
          <li>
            <InlineCode>script</InlineCode>：CLI <InlineCode>--script</InlineCode> 标志 &gt; 包配置 &gt; 根 <InlineCode>portless.json</InlineCode> 的{" "}
            <InlineCode>apps</InlineCode> 条目 &gt; 默认 <InlineCode>"dev"</InlineCode>。
          </li>
          <li>
            <InlineCode>appPort</InlineCode>：CLI <InlineCode>--app-port</InlineCode> 标志 &gt;{" "}
            <InlineCode>PORTLESS_APP_PORT</InlineCode> 环境变量 &gt; 包配置 &gt; 根 <InlineCode>portless.json</InlineCode> 的{" "}
            <InlineCode>apps</InlineCode> 条目 &gt; 自动分配。在 monorepo 根目录启动多个被代理应用时，<InlineCode>PORTLESS_APP_PORT</InlineCode>{" "}
            会被拒绝，请改用各应用自己的 <InlineCode>appPort</InlineCode>。
          </li>
          <li>
            <InlineCode>portVar</InlineCode> 与 <InlineCode>hostVar</InlineCode>：CLI <InlineCode>--port-var</InlineCode> /{" "}
            <InlineCode>--host-var</InlineCode> &gt; <InlineCode>PORTLESS_PORT_VAR</InlineCode> / <InlineCode>PORTLESS_HOST_VAR</InlineCode> &gt; 包配置 &gt; 根{" "}
            <InlineCode>apps</InlineCode> 条目 &gt; 默认 <InlineCode>PORT</InlineCode> / <InlineCode>HOST</InlineCode>。
          </li>
          <li>
            Worktree 标签：<InlineCode>--no-worktree</InlineCode> &gt; CLI <InlineCode>--prefix</InlineCode> 标志（<InlineCode>portless run</InlineCode>）&gt;{" "}
            <InlineCode>PORTLESS_PREFIX</InlineCode> 环境变量 &gt; 已链接 worktree 的分支。
          </li>
        </DocList>
      </DocSection>

      <DocSection id="monorepo" title="Monorepo">
        <DocP>
          仓库根目录下一个 <InlineCode>portless.json</InlineCode> 即可覆盖所有工作区包。portless 从{" "}
          <ExtLink href="https://github.com/vercel-labs/portless/blob/main/pnpm-workspace.yaml">pnpm-workspace.yaml</ExtLink>、或{" "}
          <InlineCode>package.json</InlineCode> 中的{" "}
          <InlineCode>"workspaces"</InlineCode> 字段（npm、yarn、bun）发现包：
        </DocP>
        <CodeBlock
          label="portless.json"
          code={`{\n  "apps": {\n    "apps/web": { "name": "myapp" },\n    "apps/api": { "name": "api.myapp" }\n  }\n}`}
        />
        <CodeBlock
          code={`portless        # 在仓库根目录运行：启动所有带 "dev" 脚本的工作区包\ncd apps/web && portless   # 只启动单个包`}
        />
        <DocP>
          <InlineCode>apps</InlineCode> 映射是可选的，仅在需要覆盖名称时使用。未列出的包仍会被自动发现，名称从其{" "}
          <InlineCode>package.json</InlineCode> 推断。
        </DocP>
        <DocP>
          若没有 <InlineCode>apps</InlineCode> 映射，主机名遵循 <InlineCode>&lt;package&gt;.&lt;project&gt;.localhost</InlineCode>{" "}
          约定。项目名称取自工作区包中最常见的 npm scope（例如 <InlineCode>@myorg/web</InlineCode> 与{" "}
          <InlineCode>@myorg/api</InlineCode> 产生 <InlineCode>myorg</InlineCode>），回退到工作区根目录名。如果某个包的短名与项目名相同，它会得到裸{" "}
          <InlineCode>&lt;project&gt;.localhost</InlineCode>，不会重复。
        </DocP>
        <DocP>
          在 monorepo 启动（无论直接派生还是经由 Turbo）中，每个被代理应用都会自动获得所有被代理应用（含自身）的{" "}
          <InlineCode>PORTLESS_URL_&lt;APP&gt;</InlineCode> 环境变量（基础名大写，点与连字符替换为下划线，例如 <InlineCode>api.myrepo</InlineCode> 对应{" "}
          <InlineCode>PORTLESS_URL_API_MYREPO</InlineCode>），变量名在 git worktree 之间保持不变而值自动带上 worktree 前缀。若不在 monorepo 启动中，可使用{" "}
          <InlineCode>portless get &lt;name&gt;</InlineCode> 或 <InlineCode>eval "$(portless env API_URL=api)"</InlineCode>。
        </DocP>
      </DocSection>

      <DocSection id="turborepo" title="Turborepo">
        <DocP>
          要将 portless 与 turborepo 搭配使用，把 <InlineCode>portless</InlineCode> 作为 <InlineCode>dev</InlineCode> 脚本，真实命令放到单独的脚本中：
        </DocP>
        <CodeBlock
          label="package.json"
          code={`{\n  "scripts": {\n    "dev": "portless",\n    "dev:app": "next dev"\n  },\n  "portless": { "name": "myapp", "script": "dev:app" }\n}`}
        />
        <DocP>
          Turbo 运行每个包的 <InlineCode>dev</InlineCode> 脚本，从而调用 portless。portless 读取配置、检测包管理器，并通过代理运行{" "}
          <InlineCode>pnpm run dev:app</InlineCode>（或 yarn/bun/npm）。使用 portless 默认配置时，无需更改 <InlineCode>turbo.json</InlineCode> 或{" "}
          <InlineCode>turbo.jsonc</InlineCode>；若你通过 <InlineCode>PORTLESS</InlineCode> 或 <InlineCode>PORTLESS_*</InlineCode> 环境变量配置 portless（如{" "}
          <InlineCode>PORTLESS=0</InlineCode>、<InlineCode>PORTLESS_STATE_DIR</InlineCode>、<InlineCode>PORTLESS_PORT</InlineCode>），Turbo 的默认严格环境模式会过滤它们，请在{" "}
          <InlineCode>turbo.json</InlineCode> 中透传：
        </DocP>
        <CodeBlock label="turbo.json" code={`{\n  "globalPassThroughEnv": ["PORTLESS", "PORTLESS_*"]\n}`} />
        <DocP>
          根目录下的 <InlineCode>pnpm dev</InlineCode> 照常通过 turbo 运行。未安装 portless 的人可以直接运行{" "}
          <InlineCode>pnpm run dev:app</InlineCode>。如果根 <InlineCode>package.json</InlineCode> 的脚本本身调用了 <InlineCode>portless</InlineCode>（例如{" "}
          <InlineCode>"dev": "portless"</InlineCode>），portless 会跳过该根脚本并直接运行 <InlineCode>turbo run &lt;script&gt;</InlineCode>，避免自我重入。
        </DocP>
        <DocP>
          当 portless 从 workspace 根目录运行时，只要 <InlineCode>turbo.json</InlineCode> 或 <InlineCode>turbo.jsonc</InlineCode> 可读，它就会使用现有的
          Turbo 集成来保留任务顺序。在根目录的 portless 配置中设置 <InlineCode>"turbo": false</InlineCode> 可改为使用直接派生。
        </DocP>
        <DocP>
          在 Turbo 模式下，Turbo 会自行启动每个包脚本，因此 portless 只设置 <InlineCode>PORT</InlineCode> 和{" "}
          <InlineCode>HOST</InlineCode>，不注入框架参数。请在框架配置中读取它们（例如 Vite 从 <InlineCode>process.env</InlineCode> 设置{" "}
          <InlineCode>server.port</InlineCode> 与 <InlineCode>server.host</InlineCode>），或设置 <InlineCode>"turbo": false</InlineCode>{" "}
          让 portless 启动应用并注入参数。
        </DocP>
      </DocSection>

      <DocSection id="script-flag" title="覆盖脚本">
        <DocP>
          为单次调用覆盖默认脚本（<InlineCode>--script</InlineCode> 仅适用于零参数模式与 <InlineCode>portless run</InlineCode>）：
        </DocP>
        <CodeBlock code={`portless --script start       # 运行 "start" 而不是 "dev"\nportless --script test        # 运行 "test" 而不是 "dev"\nportless -- --inspect         # 把参数传给脚本`} />
        <DocP>
          在 <InlineCode>--</InlineCode> 之后传入的参数会交给脚本，因此 <InlineCode>portless -- --inspect</InlineCode> 会带{" "}
          <InlineCode>--inspect</InlineCode> 运行 <InlineCode>dev</InlineCode>。在 monorepo 根目录，portless 会把参数传给每个启动的应用。
          向带有 shell 运算符或注释的脚本转发参数会以退出码 2 退出；请直接运行命令，或把脚本改为单一命令。Turbo
          模式下只检查根脚本，Turbo 会把参数原样传给每个包脚本。
        </DocP>
      </DocSection>
    </div>
  );
}
