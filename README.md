# portless

用稳定、具名的 `.localhost` URL 取代端口号，用于本地开发。为人类和智能体（agent）设计。

<p>
  <a href="https://vercel.com/labs#labs-products"><img alt="Vercel Labs Product" src="https://img.shields.io/badge/LABS-PRODUCT-0a0a0a.svg?style=for-the-badge&amp;logo=Vercel&amp;labelColor=000000" height="28"></a>
  <a href="https://www.npmjs.com/package/portless"><img alt="npm version: portless" src="https://img.shields.io/npm/v/portless.svg?style=for-the-badge&amp;labelColor=000000" height="28"></a>
  <a href="https://github.com/vercel-labs/portless/blob/main/LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/github/license/vercel-labs/portless.svg?style=for-the-badge&amp;labelColor=000000" height="28"></a>
  <a href="https://www.npmjs.com/package/portless"><img alt="npm downloads per month: portless" src="https://img.shields.io/npm/dm/portless.svg?style=for-the-badge&amp;labelColor=000000&amp;label=npm%20downloads" height="28"></a>
  <a href="https://skills.sh/vercel-labs/portless"><img alt="skills.sh" src="https://skills.sh/b/vercel-labs/portless?style=for-the-badge" height="28"></a>
</p>

```diff
- "dev": "next dev"                  # http://localhost:3000
+ "dev": "portless run next dev"     # https://myapp.localhost
```

## 安装

**全局安装（推荐）：**

```bash
npm install -g portless
```

**或作为项目开发依赖安装：**

```bash
npm install -D portless
```

> portless 仍处于 1.0 之前版本。请通过 `npm install -D portless`（由 lockfile 锁定）或在 `.tool-versions` 等版本管理器配置中固定版本，以便团队成员使用同一版本。状态目录格式可能在版本之间发生变化，这可能需要重新运行 `portless trust`。

## 运行你的应用

```bash
portless myapp next dev
# -> https://myapp.localhost
```

默认启用 HTTPS（带 HTTP/2）。首次运行时，portless 会生成一个本地 CA、信任它，并绑定 443 端口（在 macOS/Linux 上通过 sudo 自动提权）。使用 `--no-tls` 则使用纯 HTTP。

代理在你运行应用时自动启动。会通过 `PORT` 环境变量分配一个随机端口（4000–4999）。大多数框架（Next.js、Express、Nuxt 等）会自动读取该变量。对于忽略 `PORT` 的框架（Vite、VitePlus、VitePress、Vinext、Astro、React Router、Angular、Expo、React Native、Wrangler），portless 会自动注入正确的 `--port` 参数，并在需要时同时注入匹配的 `--host` 参数（Wrangler 为 `--ip`，且 `wrangler dev` 还会获得 `--inspector-port 0` 以避免并行 worktree 在 9229 端口冲突）。注入会穿透以框架或已知运行器（`bun`、`bunx`、`npx`、`pnpx`、`yarn`、`pnpm`、`npm`）开头的 package 脚本，因此 `bun vite dev`、`bun --bun vite dev` 与 `bun run --bun dev` 都能获得参数。命令参数还支持 `{PORT}`、`{HOST}` 与 `{PORTLESS_URL}` 占位符，以及 `--port-var` / `--host-var`（或 `portVar` / `hostVar`）重命名环境变量。对 `bun --bun`（或 `-b`），portless 会在子进程环境中省略 `HOST`。在使用 Turbo 的 workspace 根目录，Turbo 会自行启动每个包脚本，因此请在框架配置中读取 `PORT` 和 `HOST`，或设置 `"turbo": false`。

使用 `--quiet` 或 `PORTLESS_QUIET=1` 可隐藏启动状态行；使用 `--no-stdin` 可为 Elixir、Phoenix、Erlang 等交互式 stdin 运行时分离 stdin；重复 `--name` 可让单个开发服务器绑定多个主机名。兄弟进程（如 Vitest、Playwright）可通过 `eval "$(portless env)"` 或 `eval "$(portless env APP_URL=web API_URL=api)"` 导出合并后的 `NODE_EXTRA_CA_CERTS`、LAN 模式与服务 URL。

访问 `portless.localhost`（或 `portless.<tld>`）可查看活动路由仪表板；404 页面中指向运行中应用的链接会保留原始请求路径与查询参数。

如果被包装的命令会自我守护（进程退出，但它启动的服务器仍在已分配的端口上监听），portless 会让路由继续指向该服务器并打印其 PID。服务器停止时，路由随之移除。

自动启动时，portless 仅在代理意外退出后复用已保存的端口、TLS、TLD 与 LAN 设置。正常执行 `portless proxy stop` 会清除它们，因此下次启动使用当次传入的标志与环境变量。显式标志与环境变量（`PORTLESS_PORT`、`PORTLESS_HTTPS` 等）始终优先，因此 `PORTLESS_PORT` 会让代理在该端口启动，而不是已保存的端口。

portless 将按用户状态存储在 `~/.portless`。当代理以 sudo 运行时，它会从调用用户的 home 目录解析此路径，使代理与非特权应用进程共享同一套路由注册。

在非交互式环境（无 TTY，或 `CI=1`）中，portless 会以描述性错误退出而不是弹出提示，因此 turborepo 和 CI 脚本等任务运行器会以清晰的信息尽早失败。

## 配置

裸 `portless` 开箱即用。它通过代理运行 `package.json` 中的 `"dev"` 脚本，从包名、git 根目录或目录推断应用名称：

```bash
portless        # -> 运行 "dev" 脚本，https://<project>.localhost
```

在 `--` 之后传入的参数会交给脚本，因此 `portless -- --inspect` 会带 `--inspect` 运行 `dev`。向带有 shell 运算符或注释的脚本转发参数会以退出码 2 退出；请直接运行命令，或把脚本改为单一命令。Turbo 模式下只检查根脚本，Turbo 会把参数原样传给每个包脚本。

使用可选的 `portless.json` 覆盖默认值：

```json
{ "name": "myapp" }
```

```bash
portless        # -> 运行 "dev" 脚本，https://myapp.localhost
```

在每个项目目录中，portless 按顺序查找 `portless.json`、`.config/portless.json` 与 `package.json` 中的 `"portless"` 键，使用第一个可用的配置源。脚本默认为 `"dev"`。若配置中未设置名称，则从 `package.json` 推断。只有 `worktree` 选项会从 workspace 根目录继承到包目录；`name`、`script`、`appPort`、`portVar`、`hostVar` 和 `proxy` 只作用于当前目录。

### Monorepo（多包仓库）

仓库根目录下一个 `portless.json` 即可覆盖所有工作区包。portless 从 [`pnpm-workspace.yaml`](https://github.com/vercel-labs/portless/blob/main/pnpm-workspace.yaml)、或 `package.json` 中的 `"workspaces"` 字段（npm、yarn、bun）发现包：

```json
{
  "apps": {
    "apps/web": { "name": "myapp" },
    "apps/api": { "name": "api.myapp" }
  }
}
```

```bash
portless        # 在仓库根目录运行：启动所有带 "dev" 脚本的工作区包
cd apps/web && portless   # 只启动单个包
```

在 monorepo 启动中，每个被代理应用还会获得所有被代理应用的 `PORTLESS_URL_<APP>` 环境变量（基础名大写，点与连字符替换为下划线）。在已链接的 worktree 中，除 `worktree.hostnameTemplate` 外，还支持 `worktree.flat: true`（合并为单个 DNS 标签）与 `worktree.base`（在匹配的 DNS 后缀前插入 worktree 标签），以及 `--no-worktree`（跳过 worktree 命名）。

若没有 `apps` 映射，主机名遵循 `<package>.<project>.localhost` 约定。项目名称取自工作区包中最常见的 npm scope（例如 `@myorg/web` 与 `@myorg/api` 产生 `myorg`），回退到工作区根目录名。如果某个包的短名与项目名相同，它会得到裸 `<project>.localhost`，不会重复。

### 配置字段

| 字段       | 类型    | 默认值   | 说明                                                                 |
| ---------- | ------- | -------- | -------------------------------------------------------------------- |
| `name`     | string  | 推断     | 基础应用名。Git worktree 前缀仍然生效。                              |
| `script`   | string  | `"dev"`  | 要运行的 `package.json` 脚本名。                                     |
| `appPort`  | number  | 自动     | 子进程的固定端口。                                                   |
| `portVar`  | string  | `"PORT"` | 传递应用端口的环境变量名（也可通过 `--port-var` 或 `PORTLESS_PORT_VAR` 设置）。 |
| `hostVar`  | string  | `"HOST"` | 传递应用主机的环境变量名（也可通过 `--host-var` 或 `PORTLESS_HOST_VAR` 设置）。 |
| `proxy`    | boolean | 自动     | 是否经由代理路由。自动检测。                                         |
| `apps`     | object  |          | 工作区包的覆盖配置，以相对路径作为键。                               |
| `worktree` | object  |          | Worktree 标签风格与主机名布局（`prefix`、`hostnameTemplate`、`flat`、`base`）。根配置为每个应用的默认值；`apps` 条目按键覆盖。 |
| `turbo`    | boolean | `true`   | 设为 `false` 以使用直接派生，而不是 turborepo。                      |

每个 `apps` 条目的形状相同（`name`、`script`、`appPort`、`proxy`、`worktree`）。存在 `apps` 时，顶层字段仅在单应用模式下生效；`worktree` 例外，它为每个应用提供默认值，并可由 `apps` 条目按键覆盖。

### Worktree 主机名

在已链接的 worktree 中，`worktree.prefix` 选择标签风格：`last-segment`（默认）使用分支的最后一个 `/` 段，`branch` 保留整个分支，因此 `team-a/login` 会变成 `team-a-login`。`worktree.hostnameTemplate` 会替换整个主机名，且必须包含 `{worktree}`；可选的 `{name}` 表示基础名称，例如 `tenant.{worktree}-{name}`。模板在配置加载时校验，必须渲染为合法的 DNS 标签；超过 63 个字符的标签会在运行时用稳定哈希缩短，模板仅在存在标签时生效。`portless run --prefix` 或 `PORTLESS_PREFIX` 可直接设置标签，覆盖 `worktree.prefix`，并且在 worktree 之外也能使用；`""` 会移除标签。`--no-worktree` 跳过 worktree 配置与命名；不使用它时，当前目录或 workspace 中的无效配置会直接失败，而不是打印猜测的 URL。`portless get` 从当前目录读取 worktree 配置（包括 workspace 根目录默认值），而不是从所命名服务的包读取，因此请 `cd` 到对应包以使用其单应用选项。Worktree 选项会从 workspace 根目录继承到包目录；在根目录多应用启动时，包自己的 `portless.json` 会生效；对于 worktree 选项，仅当包没有 `portless.json` 时才使用 `package.json` 的 `"portless"` 键，而 `name`、`script`、`appPort` 和 `proxy` 保持现有优先级。重复的被代理主机名会在任何应用启动前失败。请使用唯一的应用名，或在启用 worktree 模板时包含 `{name}`。

```json
{ "worktree": { "prefix": "branch", "hostnameTemplate": "tenant.{worktree}-{name}" } }
```

### package.json 的 "portless" 键

除了单独的 `portless.json`，你也可以向 `package.json` 添加 `"portless"` 键。字符串值是设置名称的简写：

```json
{
  "name": "@myorg/web",
  "portless": "myapp"
}
```

对象形式支持所有单应用字段（`name`、`script`、`appPort`、`proxy`、`worktree`）：

```json
{
  "name": "@myorg/web",
  "portless": { "name": "myapp", "script": "dev:app" }
}
```

`package.json` 中的 `"portless"` 键优先于 `portless.json` 的应用条目，但会被 CLI 标志覆盖。

### 配置优先级

最接近的配置优先，类似 Prettier 与 ESLint：

- `name`：CLI `--name` 标志 > `package.json` `"portless"` 键 > `portless.json` 应用条目 > `package.json` 推断。
- `script`：CLI `--script` 标志 > `package.json` `"portless"` 键 > `portless.json` 应用条目 > 默认 `"dev"`。
- `appPort`：CLI `--app-port` 标志 > `PORTLESS_APP_PORT` 环境变量 > `package.json` `"portless"` 键 > `portless.json` 应用条目 > 自动分配。
- Worktree 标签：CLI `--prefix` 标志（`portless run`）> `PORTLESS_PREFIX` 环境变量 > 已链接 worktree 的分支。

### --script 标志

为单次调用覆盖默认脚本：

```bash
portless --script start       # 运行 "start" 而不是 "dev"
portless --script test        # 运行 "test" 而不是 "dev"
```

### Turborepo

要将 portless 与 turborepo 搭配使用，把 `portless` 作为 `dev` 脚本，真实命令放到单独的脚本中：

```json
{
  "scripts": {
    "dev": "portless",
    "dev:app": "next dev"
  },
  "portless": { "name": "myapp", "script": "dev:app" }
}
```

Turbo 运行每个包的 `dev` 脚本，从而调用 portless。portless 读取配置、检测包管理器，并通过代理运行 `pnpm run dev:app`（或 yarn/bun/npm）。无需对 `turbo.json` 或 `turbo.jsonc` 做任何更改。

根目录下的 `pnpm dev` 照常通过 turbo 运行。未安装 portless 的人可以直接运行 `pnpm run dev:app`。

当 `portless` 从 workspace 根目录运行时，只要 `turbo.json` 或 `turbo.jsonc` 可读，它就会使用现有的 Turbo 集成来保留任务顺序。在根目录的 portless 配置中设置 `"turbo": false` 可改为使用直接派生。

## 在 package.json 中使用

你仍然可以在 `package.json` 脚本中使用 portless：

```json
{
  "scripts": {
    "dev": "portless run next dev"
  }
}
```

配合 `portless.json`，可简化为：

```json
{
  "scripts": {
    "dev": "next dev"
  }
}
```

然后运行 `portless` 或 `portless run` 经由代理访问。

按下 Ctrl+C 时，portless 会转发中断信号并等待命令的进程树退出。再次按下 Ctrl+C 会转发另一次中断。剩余的子进程会在短暂的宽限期后被终止。

## 子域名

用子域名组织服务：

```bash
portless api.myapp pnpm start
# -> https://api.myapp.localhost

portless docs.myapp next dev
# -> https://docs.myapp.localhost
```

默认情况下，只有显式注册的子域名会被路由（严格模式）。启动代理时使用 `--wildcard`，可让已注册路由的任意子域名回退到该应用（例如 `tenant1.myapp.localhost` 无需额外注册即可路由到 `myapp` 应用）。当多个已注册路由都是某个主机名的父路由时，最具体的一个优先（`admin.api.myapp.localhost` 会路由到 `api.myapp`，而不是 `myapp`）。

## Git Worktrees

`portless run` 会自动检测 git worktree。在已链接的 worktree 中，分支名会作为子域名前缀，因此每个 worktree 都能获得自己的 URL，无需任何配置更改：

```bash
# 主 worktree（无前缀）
portless run next dev   # -> https://myapp.localhost

# 位于 "fix-ui" 分支的已链接 worktree
portless run next dev   # -> https://fix-ui.myapp.localhost
```

使用 `--name` 可在保留 worktree 前缀的同时覆盖推断出的基础名称：

```bash
portless run --name myapp next dev   # -> https://fix-ui.myapp.localhost
```

使用 `--prefix <label>`（或 `PORTLESS_PREFIX`）可自行设置标签，`""` 表示无标签。可在 [Worktree 主机名](#worktree-主机名) 中更改标签风格或整个主机名。

将 `portless run` 写入一次 `package.json`，即可在所有地方通用。主检出使用纯名称，每个 worktree 获得唯一的子域名。无冲突，无需 `--force`。

## 自定义 TLD

默认情况下，portless 使用 `.localhost`，它会在大多数浏览器中自动解析到 `127.0.0.1`。如果您偏好不同的 TLD（例如 `.test`），请使用 `--tld`：

```bash
portless proxy start --tld test
portless myapp next dev
# -> https://myapp.test
```

代理会自动同步 `/etc/hosts` 中的路由主机名（包括 `.test`），因此这些域名可在本机解析。

重复 `--tld` 可让同一应用名在多个 TLD 下从单一代理提供服务：

```bash
portless proxy start --tld localhost --tld test
portless myapp next dev
# -> https://myapp.localhost
# -> https://myapp.test
```

当配置了多个 TLD 时，`PORTLESS_URL` 使用第一个 TLD。`PORTLESS_TLD` 也接受逗号分隔的列表，例如 `PORTLESS_TLD=localhost,test`。

推荐：`.test`（IANA 保留，无冲突风险）。避免使用 `.local`（与 mDNS/Bonjour 冲突）和 `.dev`（Google 拥有，通过 HSTS 强制 HTTPS）。

### 多段 TLD

`--tld` 的值接受一个小写 DNS 名称（一个或多个点分隔标签，无结尾点），因此你拥有的域名可作为「TLD」使用。这让本地 URL 与生产环境结构一致，从而使 OAuth 回调 URI、跨子域名 Cookie 以及基于主机的路由在两种环境下表现相同：

```bash
portless proxy start --tld dev.example.com
portless myapp next dev
# -> https://myapp.dev.example.com
```

每个标签必须遵循 DNS 规则：小写字母、数字以及内部连字符，每个标签最多 63 个字符，总共最多 253 个字符。完整主机名（`app.TLD`）同样受 253 字符的 DNS 限制约束。

代理会自动同步 `/etc/hosts` 中的已注册主机名，因此 `myapp.dev.example.com` 会在本机解析到 `127.0.0.1`。这是一个仅回环（loopback）的设置：在 LAN 模式之外，代理只绑定到 `127.0.0.1` 和 `::1`（见下文），因此自定义 TLD 只能从运行代理的机器访问。要让其他设备访问代理需要使用 LAN 模式（`--lan`），但 LAN 模式下应用以 `.local` TLD 提供服务并忽略自定义 `--tld`，因此二者目前无法组合。

严格的 OAuth 提供方（Google、Apple）会拒绝 `.localhost` 和 `.test` 回调 URI，但接受真实域名，因此 `https://myapp.dev.example.com/api/auth/callback/google` 可作为回调 URI 使用。

## 工作原理

```mermaid
flowchart TD
    Browser["Browser<br>myapp.localhost"]
    Proxy["portless proxy<br>(port 80 or 443)"]
    App1[":4123<br>myapp"]
    App2[":4567<br>api"]

    Browser --> Proxy
    Proxy --> App1
    Proxy --> App2
```

1. **启动代理**：在你运行应用时自动启动，或用 `portless proxy start` 显式启动
2. **运行应用**：`portless <name> <command>` 分配一个空闲端口并向代理注册
3. **通过 URL 访问**：`https://<name>.localhost` 经由代理路由到你的应用

在 LAN 模式之外，代理及其 HTTP 重定向监听器仅绑定到 IPv4 和 IPv6 回环地址 `127.0.0.1` 和 `::1`。它们不接受通过 LAN、VPN 或其他网络接口的连入。

portless 把自身的状态行写到 stderr，因此 stdout 只包含你应用的输出。非空的 `NO_COLOR` 会禁用颜色；`FORCE_COLOR=0` 禁用颜色，`FORCE_COLOR=1` 强制启用。

当 portless 自身返回错误时（未知主机返回 404、误导向请求返回 421、应用不可达返回 502、请求循环返回 508），浏览器会看到带品牌样式的 HTML 页面。而 `Accept` 头不包含 `text/html` 的客户端（例如 curl 或 `fetch`）会收到简短的 JSON 响应体，例如 `{"error":"bad_gateway","upstream":"myapp.localhost","message":"..."}`。来自你自己应用的响应会原样转发。portless TLD 之外的主机名（例如被 DNS 屏蔽列表指向 127.0.0.1 的站点）会得到 421 Misdirected Request，而不是应用列表。

### 别名与上游服务

使用 `--upstream` 可将别名路由到监听在回环上的 HTTP 或 HTTPS 服务：

```bash
portless alias api 8080 --upstream https
portless alias api 8080 --upstream https://api.internal
portless alias api 8080 --upstream http://api.internal
```

位置参数 port 始终拨号回环。`https` 启用 TLS 并保留传入的 Host 头。`https://` authority 启用 TLS 并用完整 authority（含可选端口）覆盖 Host；SNI 使用不含端口的 DNS 主机名，IP 地址不会作为 SNI 发送。`http://` authority 在不启用 TLS 的情况下覆盖 Host。此设置不改变面向客户端的代理 TLS。authority 只接受主机名或 IP 地址及可选端口，不接受凭据、路径、查询、片段或空白。

`portless list --json` 在路由设置了上游时会包含其 `upstream` 对象，`tls` 与 `host` 值与此处一致。

上游 TLS 仅连接回环上的 HTTP/1.1 后端。portless 会禁用证书校验，因此 TLS 不会验证后端身份（即使通过 SSH 隧道也是如此）。升级 portless 后请重启代理守护进程。

`portless alias --remove` 只移除并报告 PID 为 0 的路由（包括分离的 Compose 路由），运行中应用拥有的路由会被保留。它也会移除代理已不再服务的 TLD 上的同名路由，并把这类主机名的最后一个标签视为其 TLD；对于之前的多段 TLD，请传入 `--tld` 或完整主机名。

## HTTP/2 + HTTPS

默认启用 HTTPS（带 HTTP/2）。浏览器将每个主机的 HTTP/1.1 连接数限制为 6 条，这会成为服务大量未打包文件的开发服务器（Vite、Nuxt 等）的瓶颈。HTTP/2 通过单一连接多路复用所有请求。

WebSocket 在两种协议版本上都可工作，因此开发服务器 HMR（Next.js、Vite 等）可通过代理工作：HTTP/1.1 的 `Upgrade` 请求原样转发，而通过 HTTP/2 连接打开的 WebSocket 使用扩展 CONNECT（RFC 8441）。

首次运行时，portless 会生成一个本地 CA 并将其添加到系统信任存储。无浏览器警告，无需手动设置。

## 非特权模式

低于 1024 的端口通常需要 root，因此 portless 会通过 `sudo` 提权来绑定 443 或 80。在无法提权的机器上——例如受管控的笔记本电脑、CI 运行器，或没有终端可输入密码的智能体会话——可以使用 `--unprivileged` 启动代理：

```bash
portless proxy start --unprivileged
# -> http://myapp.localhost，无 sudo 提示，不安装任何东西
```

macOS 只允许非 root 进程在通配符地址上绑定低于 1024 的端口，因此代理会改为绑定 `0.0.0.0` 和 `::`，然后在 accept 时以及每个请求、每次升级时再次拒绝所有非回环对端连接。结果仍是仅回环（loopback-only）的代理，但无需 root。Windows 没有特权端口规则，因此该标志在那里只改变绑定地址。Linux 通过 sysctl 划定边界；portless 会检查它，当端口仍不可达时，会带上确切的命令直接报错退出，而不是回退到其他端口：

```bash
sudo sysctl -w net.ipv4.ip_unprivileged_port_start=80   # 每台机器执行一次
```

该模式承诺不出现任何提示，因此默认在端口 80 上以纯 HTTP 提供服务：把生成的 CA 安装进信任存储本身就是一种提示。无论如何，`*.localhost` 都是安全上下文，因此 `Secure` Cookie 和 Service Worker 在 HTTP 上也能工作。传入 `--https` 可在 443 上保持 HTTPS；此模式会生成 CA 但绝不安装它，因此在你自己运行一次 `portless trust` 之前，浏览器会发出警告。

它也绝不写入 hosts 文件，因为这需要 root：此模式下自动 hosts 同步是关闭的，同时设置 `PORTLESS_SYNC_HOSTS=1` 会被拒绝。`.localhost` 名称在浏览器中无需 hosts 文件即可解析。对于 Safari 或自定义 TLD，请自己运行一次 `portless hosts sync`；使用自定义 TLD 时代理启动时会提示这一点。

该模式会记录在状态目录中，因此自动启动会复用它，`PORTLESS_UNPRIVILEGED=1` 无需标志即可选中它。它绝不请求 `sudo`，这也意味着无 TTY 时不退出的规则不适用：代理可以在全新机器上由脚本或智能体自动启动。在 LAN 模式下，该标志只省去 sudo 这一步，因为 LAN 模式本来就需要远程对端。在 `service install` 下服务仍以 root 运行，因此该标志在那里并不能消除提示，但会保留其他效果：除非传入 `--https`，否则在端口 80 上以纯 HTTP 提供服务、关闭 hosts 同步、仅接受回环对端。

在开启了应用防火墙的 Mac 上，首次通配符绑定会为 Node 弹出「是否允许传入连接」提示。无需密码，无论你怎么回答，代理仍会拒绝非回环对端。

```bash
# 使用你自己的证书（例如来自 mkcert）
portless proxy start --cert ./cert.pem --key ./key.pem

# 禁用 HTTPS（端口 80 上的纯 HTTP）
portless proxy start --no-tls

# 如果你在首次运行时跳过了信任提示，之后可再信任该 CA
portless trust
```

在 Linux 上，`portless trust` 支持 Debian/Ubuntu、Arch、Fedora/RHEL/CentOS 以及 openSUSE（通过 `update-ca-certificates` 或 `update-ca-trust`）。在 Windows 上，它使用 `certutil` 将 CA 添加到系统信任存储。在 WSL 上，它会同时更新 Linux 信任存储和 Windows 当前用户的 Root 存储，以便 Windows 浏览器信任 portless 的 HTTPS 证书。在 WSL2 宿主上运行的 Linux 容器只使用 Linux 信任存储。

## 随系统启动

将代理安装为操作系统开机启动服务，这样重启后无需从终端启动代理即可获得干净的 HTTPS URL：

```bash
portless service install
portless service install --lan
portless service install --wildcard
PORTLESS_STATE_DIR=~/.portless-lan PORTLESS_LAN=1 portless service install
portless service status
portless service uninstall
```

除非提供了安装选项或 `PORTLESS_*` 环境变量，否则该服务使用 portless 默认值：端口 443 上的 HTTPS 以及 `.localhost` 名称。`service install` 接受你可配合 `proxy start` 使用的代理选项，包括 `--port`、`--no-tls`、`--lan`、`--ip`、`--tld`、`--wildcard`、`--cert` 和 `--key`。使用 `--state-dir <path>` 或 `PORTLESS_STATE_DIR=<path>` 可选择服务状态和日志的写入位置。

所选的服务配置会被写入 launchd、systemd 或任务计划程序，并在重启后复用。`portless service status` 会报告已安装的端口、HTTPS 模式、TLD、LAN 模式、通配符模式以及状态目录。macOS 和 Linux 会安装 root 拥有的服务，以便端口 443 能在开机时绑定。Windows 安装一个以 SYSTEM 运行的任务计划程序启动任务。安装和移除可能需要管理员权限。`portless clean` 会自动移除该服务。

## LAN 模式

```bash
portless proxy start --lan
portless proxy start --lan --https
portless proxy start --lan --ip 192.168.1.42
```

`--lan` 显式将代理绑定到 IPv4 和 IPv6 未指定地址 `0.0.0.0` 和 `::`，并切换到 mDNS 发现。这使得服务以 `<name>.local` 的形式供同一网络中的设备访问。portless 会自动检测你的 LAN IP 并自动跟随 Wi-Fi/IP 变化，但你可以用 `--ip <address>` 或导出 `PORTLESS_LAN_IP` 固定另一个地址。在你的 shell 中设置 `PORTLESS_LAN=1`（0/1 布尔值），可使代理每次启动时默认进入 LAN 模式。

portless 在代理运行期间将 LAN 模式保存到 `proxy.lan`，但只有代理意外退出才会把它保留给自动启动。正常执行 `portless proxy stop` 会清除它，因此下次启动使用当次的标志与 `PORTLESS_LAN`。用 `PORTLESS_LAN=0` 可在单次启动中切回 `.localhost` 模式。如果代理已在运行且显式 LAN/TLS/TLD 设置不同，portless 会发出警告并要求你先停止它。

LAN 模式依赖于 portless 已经派生的系统 mDNS 工具：macOS 自带 `dns-sd`，而 Linux 使用来自 `avahi-utils` 的 `avahi-publish-address`（通过 `sudo apt install avahi-utils` 或你发行版的等效命令安装）。如果命令缺失或你的网络不可达，`portless proxy start --lan` 会打印相关错误并退出。

### 框架注意事项

- **Next.js**：将你的 `.local` 主机名添加到 `allowedDevOrigins`：

  ```js
  // next.config.js
  module.exports = {
    allowedDevOrigins: ["myapp.local", "*.myapp.local"],
  };
  ```

- **Expo / React Native**：portless 始终注入 `--port`。React Native 还会获得 `--host 127.0.0.1`。在 LAN 模式之外，Expo 会获得 `--host localhost`；但在 LAN 模式下，portless 会让 Metro 保持默认的 LAN 主机行为，而不是强制 `--host` 或 `HOST`。

## Tailscale 共享

与 [Tailscale](https://tailscale.com) 网络上的队友共享你的开发服务器：

```bash
portless myapp --tailscale next dev
# -> https://myapp.localhost           (本地)
# -> https://devbox.yourteam.ts.net    (tailnet)
```

每个 `--tailscale` 应用以根挂载方式运行在各自的 Tailscale HTTPS 端口上，因此无需框架的 `basePath` 配置。第一个应用获得端口 443，后续应用获得 8443、8444 等。

```bash
portless myapp --tailscale next dev     # -> https://devbox.ts.net
portless api --tailscale pnpm start     # -> https://devbox.ts.net:8443
```

使用 `--funnel` 通过 [Tailscale Funnel](https://tailscale.com/kb/1223/funnel/) 将开发服务器暴露到公共互联网：

```bash
portless myapp --funnel next dev
# -> https://devbox.yourteam.ts.net    (公共)
```

在 `--tailscale` 或 `--funnel` 能够注册 HTTPS URL 之前，必须先启用 Tailscale HTTPS 证书。在 `--funnel` 注册公共 URL 之前，还必须已为 tailnet 和节点启用 Funnel。如果任一设置缺失，portless 会在启动子进程之前退出。

在你的 shell 配置文件或 `.env` 中设置 `PORTLESS_TAILSCALE=1`，即可默认共享每个应用。`portless list` 会同时显示本地和 tailnet URL。Tailscale serve 注册会在应用退出时自动清理。

需要安装并连接 Tailscale CLI（`tailscale up`），且已启用 Tailscale HTTPS 证书。

## ngrok 共享

通过 [ngrok](https://ngrok.com) 将开发服务器暴露到公共互联网：

```bash
portless myapp --ngrok next dev
# -> https://myapp.localhost           (本地)
# -> https://abc123.ngrok.app          (公共)
```

在你的 shell 配置文件或 `.env` 中设置 `PORTLESS_NGROK=1`，即可在 portless 运行应用时默认启用 ngrok。`portless list` 会同时显示本地和 ngrok URL。ngrok 隧道会在应用退出时自动清理。

需要安装并已认证的 ngrok CLI。如果 ngrok 报告认证错误，运行 `ngrok config add-authtoken <token>` 后重试。

## NetBird 共享

通过 NetBird 暴露开发服务器：

```bash
portless myapp --netbird next dev
```

需先安装 NetBird CLI 并通过 `netbird up` 连接。`--netbird` 或 `PORTLESS_NETBIRD=1` 会运行 `netbird expose`（`PORTLESS_NETBIRD=0` 禁用），在子进程中设置 `PORTLESS_NETBIRD_URL`，并记录隧道 PID 以便退出时或通过 `portless prune` 清理。支持 `--netbird-password`、`--netbird-pin` 与 `--netbird-groups`（及其 `PORTLESS_NETBIRD_*` 环境变量）。

## Cloudflare 共享

通过 Cloudflare Quick Tunnel 将开发服务器暴露到公共互联网，无需 Cloudflare 账号：

```bash
portless myapp --cloudflare next dev
# -> https://<random>.trycloudflare.com  (公共)
```

设置 `PORTLESS_CLOUDFLARE=1` 可默认启用。`portless list` 会显示 Cloudflare URL，应用会通过 `PORTLESS_CLOUDFLARE_URL` 获得该地址。可与 `--ngrok`、`--tailscale` 或 `--funnel` 组合使用。隧道会在应用退出时停止。Quick Tunnel 不支持 Server-Sent Events，最多允许 200 个在途请求，且每次运行都会获得新的 URL。需要 PATH 中存在 [`cloudflared`](https://developers.cloudflare.com/tunnel/downloads/) CLI。

## Docker Compose

```bash
portless compose up [args...]
portless compose up -d [args...]
portless compose down [args...]
```

运行一个 Docker Compose 项目，让每个服务都获得具名 URL。每个发布 HTTP 端口的服务都会获得 `https://<service>.<project>.localhost`，因此两个都发布 8080 端口的项目可以同时运行。

```bash
portless compose up -d   # -> https://web.shop.localhost、https://api.shop.localhost
portless compose down
```

把 `-f`、`-p`、`--profile`、`--env-file` 等全局 compose 参数放在命令之前，与 `docker compose` 一致。其他 compose 命令（如 `logs`、`ps`）会原样执行。

项目首次启动时，portless 会为每个已发布的 HTTP 端口在 127.0.0.1 上选择一个空闲端口，并在后续运行中复用。由于端口不变，路由在 `restart`、`stop` 再 `start` 以及 Docker 重启容器后仍然有效。已路由的服务不能扩展到多个容器，因为副本需要使用同一个主机端口。

- 数据库和缓存端口（如 5432、3306、6379、27017）保留其发布端口，因此现有连接字符串继续可用。UDP 端口和 `network_mode: host` 的服务不会被修改。
- 发布多个 HTTP 端口的服务，第一个端口获得 `<service>.<project>`，其余每个端口获得 `<port>.<service>.<project>`。

在前台运行时，compose 退出后 portless 会移除路由。使用 `-d` 时，路由会保留到你运行 `portless compose down`；`down` 会移除已停止容器的路由，并保留仍在运行的容器路由。在缺少 compose 文件的目录中运行 `down` 时可传入 `-p`。请用 `portless compose up` 启动项目，因为直接运行 `docker compose up` 会用原始端口重建容器。

用 label 配置服务：

```yaml
services:
  frontend:
    labels:
      portless.name: site # -> https://site.shop.localhost
      portless.ports: "3000" # 只路由这些容器端口
  admin:
    labels:
      portless.enable: "false" # 保持此服务不变
```

每个被路由的服务都会获得 `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS`，因此容器内的 Vite 开发服务器会接受其 portless 主机名。如果服务已设置该变量，portless 会保留其值。

## 命令

运行 `portless --help` 查看命令列表与常用应用选项，`portless proxy --help` 查看代理选项，`portless <command> --help` 查看单个命令详情。`--help` 与 `-h` 只打印帮助，绝不运行命令；在 `run <cmd>`、`compose <subcommand>` 或 `--` 之后，它们属于被包装的命令，因此 `portless run next dev --help` 会把 `--help` 传给 Next.js。用法错误（未知标志、缺少参数、无终端却需要 `--yes` 的命令等）以退出码 `2` 退出，其他失败以 `1` 退出；被包装的命令（`run`、具名应用与 `compose`）保留自身的退出码。`run`、具名应用与 `service install` 的取值标志接受 `--flag value` 或 `--flag=value`。使用 `portless list --json` 或 `portless get <name> --json` 获取 JSON 输出。

```bash
portless                        # 通过代理运行 dev 脚本
portless                        # 在 monorepo 根目录运行：运行所有工作区包
portless -- [args...]           # 把 -- 之后的参数传给脚本
portless run [--name <name>] [--prefix <label>] [--no-worktree] [cmd] [args...]  # 推断名称，通过代理运行
portless <name> <cmd> [args...]  # 在 https://<name>.localhost 运行应用
portless get <name>              # 打印服务的 URL（用于脚本或环境变量中的跨服务引用）
portless get <name> --json       # 以 JSON 打印名称、主机名与 URL（匹配活动路由时含 port）
portless env [name] [VAR=name...] [--no-worktree] [--json]  # 为兄弟进程导出 CA 信任、LAN 模式与服务 URL
portless completion <bash|zsh|fish>  # 打印 bash、zsh 或 fish 的 Shell 自动补全脚本
portless alias <name> <port>     # 注册一条静态路由（例如用于 Docker）
portless alias <name> <port> --force  # 覆盖已有路由
portless alias <name> <port> --tld <tld>  # 只在指定 TLD 上注册别名
portless alias <name> <port> --upstream https  # 别名指向回环上的 HTTPS 服务
portless alias <name> <port> --upstream https://api.internal  # 设置 TLS、Host 与 SNI
portless alias --remove <name>   # 移除一条静态路由
portless alias --remove <name> --tld <tld>  # 只移除指定 TLD 的静态路由
portless compose up [args...]    # 运行 Docker Compose 项目，每个服务一条路由
portless compose down            # 停止项目并移除其路由
portless list                    # 显示活动路由和运行时长
portless list --json             # 以 JSON 打印路由
portless doctor                  # 检查代理、路由、DNS 以及 CA 信任
portless doctor --json           # 以 JSON 打印诊断报告
portless trust                   # 将本地 CA 添加到系统信任存储（Linux 同时更新 Chrome/Chromium NSS）
portless trust --device          # 通过局域网二维码向手机等设备分发本地 CA 证书（有效 10 分钟）
portless clean                   # 预览并确认后移除状态、服务、CA 信任项以及 hosts 区块
portless clean --yes             # 跳过确认执行清理（CI 或无终端时必需）
portless prune                   # 清理崩溃会话遗留的过期路由、共享与孤立进程（run 启动时也会执行）
portless prune --force           # 对上次清理中记录存活的进程成员发送 SIGKILL
portless hosts sync              # 将路由与 /etc/hosts 对齐（修复 Safari）
portless hosts clean             # 从 /etc/hosts 移除 portless 条目

# 禁用 portless（直接运行命令；get、list 等命令仍正常运行）
PORTLESS=0 pnpm dev              # 绕过代理，使用默认端口

# 代理控制
portless proxy start             # 启动 HTTPS 代理（端口 443，守护进程）
portless proxy start --no-tls    # 不启用 HTTPS 启动（端口 80）
portless proxy start --lan       # 以 LAN 模式启动（用于设备的 mDNS .local）
portless proxy start -p 1355     # 在自定义端口启动（无需 sudo）
portless proxy start --unprivileged  # 不用 sudo 在端口 80 上以纯 HTTP 启动（通配符绑定，仅回环对端）
portless proxy start --foreground  # 以前台方式启动（用于调试）
portless proxy start --wildcard  # 允许未注册子域名回退到父路由
portless proxy stop              # 停止代理

# OS 开机启动服务
portless service install         # 操作系统启动时启动 HTTPS 代理
portless service install --lan   # 以 LAN 模式启动服务
portless service install --wildcard  # 在服务中持久化通配符路由
portless service status          # 显示服务与代理状态
portless service uninstall       # 移除开机启动服务
```

`portless prune` 移除过期路由与共享，不会杀掉无关的端口占用进程。已记录的进程组只要仍有存活成员，即使它已关闭端口，其路由与共享也会被保留；prune 会记录存活的成员，并在 `portless prune --force` 重试时将其停止。无法验证的进程组会被保留并报告，绝不发送信号；无法证明属于已记录进程组的端口占用进程同样只报告、不杀掉。prune 与 clean 仅在可执行文件名匹配时才停止已记录的 ngrok 与 cloudflared 隧道（包括 Windows 上）。

URL 无法加载时请先运行 `portless doctor`。它检查代理、路由、DNS 与 CA 信任，不改变任何状态，并打印建议的修复方案。使用 `portless doctor --json` 可以 JSON 打印报告。

`portless clean` 会预览清理内容并请求确认。在 CI 或无终端时使用 `portless clean --yes`（或 `-y`）。在 macOS 与 Linux 上，失败的 CA、状态文件或 hosts 步骤会以 sudo 对同一组白名单目标重试。如果无法确认代理已停止，其 PID、端口、运行时标记文件与 CA 文件会被保留，CA 也保持受信任。服务、CA、状态文件与 hosts 清理失败会产生非零退出码。

在 macOS 与 Linux 上，`portless trust`、`portless proxy stop`、`portless prune`、`portless hosts sync`、`portless service install` 与 `portless clean` 仅在状态目录无法被其他用户更改时才会操作它。该目录及其每一级父目录必须归你或 root 所有，且不可被组或其他用户写入。设置了 sticky 位的父目录（如 `/tmp`）是允许的。路径上的符号链接仅当归你或 root 所有、且位于通过同样检查的目录中时才被接受。目录未通过检查时，`portless trust`、`portless proxy stop`、`portless prune`、`portless hosts sync` 与 `portless service install` 会带上原因退出，不发送任何信号，也不修改 hosts 文件。代理不会从这样的目录启动，注册路由的命令（如 `portless run` 与 `portless alias`）会以同样的原因退出。已在运行的代理保留已加载的路由，并停止重新加载。portless 绝不修改未通过检查的状态目录的权限或所有者。请对它指出的目录执行 `chmod go-w <dir>`，或将 `PORTLESS_STATE_DIR` 指向只有你可写的目录。`portless clean` 会放过这样的目录，打印原因并以非零码退出；未通过检查的 `/tmp/portless` 目录会被跳过而不报错。`portless proxy stop` 与 `portless clean` 仅在没有任何迹象表明记录的 PID 与代理端口上应答的进程不是同一进程时，才会向该 PID 发送信号。

### 选项

```
-p, --port <number>             代理端口（默认：443，使用 --no-tls 时为 80）
--no-tls                        禁用 HTTPS（在端口 80 上使用纯 HTTP）
--https                         强制启用 HTTPS（覆盖 PORTLESS_HTTPS=0；与 --no-tls 同用退出码 2）
--lan                           启用 LAN 模式（用于真实设备的 mDNS .local；doctor 中用于运行 LAN 检查）
--ip <address>                  固定一个特定 LAN IP（禁用自动跟随；与 --lan 一起使用）
--cert <path>                   使用自定义 TLS 证书
--key <path>                    使用自定义 TLS 私钥
--foreground                    以前台方式运行代理，而非守护进程
--tld <tld>                     使用自定义 TLD 代替 .localhost；重复以使用多个；portless alias 中可重复或逗号分隔以仅覆盖指定 TLD
--wildcard                      允许未注册子域名回退到父路由
--unprivileged                  不用 sudo 绑定 1024 以下端口（通配符绑定、仅回环对端，除非 --https 否则纯 HTTP）
--state-dir <path>              配合 service install 使用自定义状态目录
--script <name>                 运行特定的 package.json 脚本（默认：dev；仅零参数模式与 portless run）
--app-port <number>             为应用使用固定端口（跳过自动分配；多应用启动时拒绝 PORTLESS_APP_PORT）
--tailscale                     在你的 Tailscale 网络（tailnet）上共享应用
--funnel                        通过 Tailscale Funnel 公开共享应用
--ngrok                         通过 ngrok 公开共享应用
--cloudflare                    通过 Cloudflare Quick Tunnel 公开共享应用
--force                         杀掉现有进程并接管其路由；portless alias 中覆盖已有路由并停止冲突应用
--name <name>                   使用 <name> 作为应用名
--prefix <label>                设置 worktree 标签（"" 表示无标签；仅 portless run）
--no-worktree                   跳过 worktree 配置与命名（仅 portless get）
--upstream <value>              别名后端：https、https://<host>[:<port>] 或 http://<host>[:<port>]（仅 portless alias）
--json                          以 JSON 输出（仅 portless list、get、doctor）
--yes, -y                       跳过确认（仅 portless clean；CI 或无终端时必需）
```

### 环境变量

```
# 配置
PORTLESS_PORT=<number>          覆盖默认代理端口
PORTLESS_APP_PORT=<number>      为应用使用固定端口（同 --app-port）
PORTLESS_HTTPS=0                禁用 HTTPS（同 --no-tls）
PORTLESS_LAN=1                  设置为 1 时启用 LAN 模式（自动检测 LAN IP）
PORTLESS_LAN_IP=<address>       为 LAN 模式固定一个特定 LAN IP
PORTLESS_TLD=<tld>[,<tld>]      使用一个或更多 TLD（例如 localhost,test）
PORTLESS_PREFIX=<label>         设置 worktree 标签（"" 表示无标签，同 --prefix）
PORTLESS_WILDCARD=1             允许未注册子域名回退到父路由
PORTLESS_SYNC_HOSTS=0           禁用 /etc/hosts 的自动同步（默认开启）
PORTLESS_TAILSCALE=1            在你的 Tailscale 网络上共享应用（同 --tailscale）
PORTLESS_FUNNEL=1               通过 Tailscale Funnel 公开共享应用（同 --funnel）
PORTLESS_NGROK=1                通过 ngrok 公开共享应用（同 --ngrok）
PORTLESS_UNPRIVILEGED=1         不用 sudo 绑定 1024 以下端口（同 --unprivileged）
PORTLESS_CLOUDFLARE=1           通过 Cloudflare Quick Tunnel 公开共享应用（同 --cloudflare）
PORTLESS_STATE_DIR=<path>       覆盖状态目录

# 注入到子进程
PORT                            子进程应监听的临时端口
HOST                            通常为 127.0.0.1（LAN 模式下 Expo 会省略）
PORTLESS_URL                    主要公开 URL（例如 https://myapp.localhost）
PORTLESS_TAILSCALE_URL          应用的 Tailscale URL（当 --tailscale 生效时）
PORTLESS_NGROK_URL              应用的 ngrok URL（当 --ngrok 生效时）
PORTLESS_CLOUDFLARE_URL         应用的 Cloudflare URL（当 --cloudflare 生效时）
NODE_EXTRA_CA_CERTS             portless CA 的路径（当 HTTPS 生效时）
```

> **保留名称：** `run`、`get`、`env`、`alias`、`compose`、`hosts`、`list`、`doctor`、`trust`、`clean`、`prune`、`proxy`、`service`、`completion` 和 `mcp` 是子命令，不能直接用作应用名。使用 `portless run <cmd>` 从你的项目推断名称，或使用 `portless --name <name> <cmd>` 强制指定任意名称（包括保留名称）。

## MCP 服务器

```bash
portless mcp [--tools <profiles>]
```

启动一个 stdio MCP 服务器，通过标准输入输出交换按行分隔的 JSON-RPC 消息。支持 MCP `2026-07-28`（`server/discover` 与按请求 `_meta`）以及旧版 `initialize` 协议 `2025-11-25` 至 `2024-11-05`（含 `2025-03-26` JSON-RPC 批处理）。`--tools` 接受逗号分隔的配置组。默认为 `core`；`default` 是 `core` 的别名，`full` 是 `all` 的别名。

- `core`：`list`、`get`、`env`、`alias_add`、`alias_remove`、`tools_profiles`
- `proxy`：`proxy_start`、`proxy_stop`
- `diagnostics`：`doctor`、`prune`、`version`
- `all`：上述配置组中的所有工具

除 `tools_profiles` 外，所有工具都接受共享的 `cwd`、`extraArgs` 和 `timeoutMs` 参数。`cwd` 默认为服务器的工作目录，`extraArgs` 会追加在工具的类型化参数之后，`timeoutMs` 默认为 120000。`list`、`get` 与 `doctor` 工具同样可以传入 `--json` 获取 JSON 输出。错误的参数（未知或类型不对）以及调用未启用的工具会返回带 `isError: true` 的工具结果并说明修复方法，让模型能够纠正调用；未知参数会列出该工具自身的参数。

服务器不暴露开发服务器启动命令：`portless run`、`portless <name> <cmd>`、`portless --name <name> <cmd>` 以及零参数模式都会在前台启动开发服务器，而 MCP 没有脱离（detached）形式。`portless proxy start --foreground` 会阻塞。`portless trust`、`portless clean`、`portless hosts sync`、`portless hosts clean` 以及 `portless service` 可能提示 sudo 并需要 TTY。`portless mcp` 和 `portless mcp --help` 被省略，因为它们分别是服务器本身和面向人类的帮助。

默认 `core` 配置组使用以下客户端配置：

```json
{ "mcpServers": { "portless": { "command": "portless", "args": ["mcp"] } } }
```

启用所有工具使用以下配置：

```json
{ "mcpServers": { "portless": { "command": "portless", "args": ["mcp", "--tools", "all"] } } }
```

### 面向 AI Agent

从 [skills.sh](https://skills.sh/vercel-labs/portless) 将 portless skill 安装到 Agent 环境：

```bash
npx skills add vercel-labs/portless
```

## 卸载 / 重置

要从你的机器移除 portless 数据（`~/.portless` 下的代理状态与系统状态目录、已安装的开机启动服务、portless 安装到操作系统信任存储中的本地 CA，以及 `/etc/hosts` 中的 portless 区块）：

```bash
portless clean
```

该命令会预览这些操作并请求确认；在 CI 或无终端时使用 `portless clean --yes`（或 `-y`）。macOS/Linux 可能会提示输入 `sudo`，失败的 CA、状态文件与 hosts 步骤会以 sudo 对同一组白名单目标重试。如果无法确认代理已停止，其 PID、端口、运行时标记文件与 CA 文件会被保留，CA 也保持受信任。服务、CA、状态文件与 hosts 清理失败会产生非零退出码。通过 `--cert` 和 `--key` 传入的自定义证书路径不会被删除。如果信任存储移除仍然失败，portless 会保留其 CA 证书和密钥，以便后续 `portless clean` 能安全重试。其他用户拥有或可写的状态目录会被放过：clean 打印原因并以非零码退出，未通过检查的 `/tmp/portless` 目录会被跳过而不报错（参见[命令](#命令)中的状态目录规则）。

## Safari / DNS

`.localhost` 子域名在 Chrome、Firefox 和 Edge 中会自动解析到 `127.0.0.1`。Safari 依赖系统 DNS 解析器，它在所有配置下可能无法处理 `.localhost` 子域名。

如果 Safari 找不到你的 `.localhost` URL：

```bash
portless hosts sync    # 将当前路由与 /etc/hosts 对齐
portless hosts clean   # 稍后清理
```

默认情况下会自动同步 `/etc/hosts` 中的路由主机名（`.localhost`、自定义 TLD、LAN `.local`）。设置 `PORTLESS_SYNC_HOSTS=0` 可禁用。如果某个路由主机名无法解析，注册它的命令会给出警告，并提示你运行 `portless hosts sync`。

手动同步会将 portless 管理的条目与当前路由对齐，并在没有路由时移除过期条目。写入前必须成功读取 hosts 文件，并逐条校验写入结果。读取或校验失败时会走正常的同步错误路径。

## 故障排查

运行 `portless doctor` 可检查本地健康状况而不改变状态。它会检查 Node.js、状态目录、代理存活、路由条目、HTTPS CA 信任、主机名解析以及 LAN 模式前置条件，然后打印建议的修复方案。使用 `portless doctor --json` 可以 JSON 打印报告。代理未处于 LAN 模式时，可用 `portless doctor --lan` 运行 LAN 模式检查；`--ip <address>` 效果相同，且必须是合法的 IP 地址。

## 在 Portless 应用之间做代理

如果你的前端开发服务器（例如 Vite、webpack）将 API 请求代理到另一个 portless 应用，请确保代理重写 `Host` 头。否则，portless 会把请求路由回前端，形成无限循环。

**Vite**（`vite.config.ts`）：

```ts
server: {
  proxy: {
    "/api": {
      target: "https://api.myapp.localhost",
      changeOrigin: true,
      ws: true,
    },
  },
}
```

**webpack-dev-server**（`webpack.config.js`）：

```js
devServer: {
  proxy: [{
    context: ["/api"],
    target: "https://api.myapp.localhost",
    changeOrigin: true,
  }],
}
```

portless 会自动在子进程中设置 `NODE_EXTRA_CA_CERTS`，以便 Node.js 信任 portless CA。如果你在 portless 之外运行一个独立的 Node.js 进程，请手动将其指向 CA：`NODE_EXTRA_CA_CERTS=~/.portless/ca.pem`。或者，使用 `--no-tls` 使用纯 HTTP。

portless 会检测到这种错误配置，并返回 `508 Loop Detected` 以及指向此修复方案的提示消息。

## 开发

本仓库是一个使用 [Turborepo](https://turbo.build) 的 pnpm workspace monorepo。可发布的包位于 [`packages/portless/`](https://github.com/vercel-labs/portless/tree/main/packages/portless)。

进行仓库开发请使用 Node.js 24+ 与 pnpm 11。[`.node-version`](https://github.com/vercel-labs/portless/blob/main/.node-version) 文件为版本管理器固定了 Node 主版本。

```bash
pnpm install          # 安装所有依赖
pnpm build            # 构建所有包
pnpm test             # 运行测试
pnpm test:coverage    # 运行带覆盖率的测试
pnpm lint             # 对所有包进行 Lint
pnpm type-check       # 对所有包进行类型检查
pnpm format           # 使用 Prettier 格式化所有文件
```

## 需求

- Node.js 24+
- Bun 1.4.4+（可选，在 Bun 下运行 HTTPS 代理时需要）
- macOS、Linux 或 Windows
- Tailscale CLI（可选，用于 `--tailscale` 和 `--funnel`）
- ngrok CLI（可选，用于 `--ngrok`）
- NetBird CLI（可选，用于 `--netbird`）
- cloudflared CLI（可选，用于 `--cloudflare`）

## 社区工具

以下配套工具由各自作者独立维护，并非由 Vercel 维护：

- [portless-manager](https://github.com/SiyeolBaek/portless-manager)：适用于 macOS 的 SwiftBar 菜单栏伴侣工具
- [portless-studio](https://github.com/keven-bardales/portless-studio)：独立的本地活动路由仪表板
- [PortlessBar](https://github.com/akshitkrnagpal/portlessbar)：原生 macOS 活动路由菜单栏工具
