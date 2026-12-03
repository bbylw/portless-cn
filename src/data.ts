/** 首页各区域所需的内容数据，全部来自 README.md 文档 */

declare const __UPSTREAM_VERSION__: string | undefined;

/** 上游 portless 版本：构建时与客户端均自动向 npm registry latest 同步，离线时回退到基线版本。 */
export const upstreamVersion: string =
  typeof __UPSTREAM_VERSION__ === "string" && __UPSTREAM_VERSION__.length > 0
    ? __UPSTREAM_VERSION__
    : "0.19.0";

export const heroDiff = {
  before: '"dev": "next dev"',
  beforeUrl: "http://localhost:3000",
  after: '"dev": "portless run next dev"',
  afterUrl: "https://myapp.localhost",
};

export const features = [
  {
    icon: "🔗",
    title: "稳定的具名 URL",
    desc: "用 https://myapp.localhost 取代 http://localhost:3000。端口号随时变，具名域名始终稳定。",
  },
  {
    icon: "🔒",
    title: "默认 HTTPS + HTTP/2",
    desc: "首次运行自动生成本地 CA 并信任，无浏览器警告。HTTP/2 多路复用解除 6 连接限制瓶颈。",
  },
  {
    icon: "🚀",
    title: "零配置启动",
    desc: "裸 portless 开箱即用，自动推断应用名、运行 dev 脚本、通过代理路由，无需手动设置。",
  },
  {
    icon: "🌐",
    title: "子域名组织",
    desc: "用子域名组织服务：api.myapp、docs.myapp 各得其所。支持严格模式与通配符模式。",
  },
  {
    icon: "🌳",
    title: "Git Worktree 感知",
    desc: "分支名自动作为子域名前缀，每个 worktree 都有独立 URL，无需改 package.json。",
  },
  {
    icon: "📱",
    title: "LAN 模式",
    desc: "--lan 通过 mDNS 让同一网络中的手机、平板以 .local 域名访问你的开发服务器。",
  },
  {
    icon: "⚡",
    title: "框架自动适配",
    desc: "为 Next.js、Vite、Vinext、VitePress、Astro、Expo、Wrangler 等自动注入正确的 --port 和 --host 参数。",
  },
  {
    icon: "🤝",
    title: "Tailscale / ngrok / NetBird / Cloudflare 共享",
    desc: "--tailscale 在 tailnet 上共享，--funnel 暴露到公共互联网，--ngrok、--netbird 与 --cloudflare 生成远程共享隧道。",
  },
];

export const installCommands = [
  {
    label: "全局安装（推荐）",
    cmd: "npm install -g portless",
  },
  {
    label: "作为项目开发依赖安装",
    cmd: "npm install -D portless",
  },
];

export const quickStart = [
  {
    title: "安装",
    desc: "全局安装 portless，或作为项目开发依赖安装。",
    code: "npm install -g portless",
  },
  {
    title: "运行你的应用",
    desc: "portless 会在代理后面运行你的框架，分配具名 URL。",
    code: "portless myapp next dev\n# -> https://myapp.localhost",
  },
  {
    title: "零配置",
    desc: "裸 portless 运行 dev 脚本，从包名或 git 根目录推断应用名。",
    code: "portless\n# -> 运行 \"dev\" 脚本，https://<project>.localhost",
  },
];

export const commands = [
  {
    cmd: "portless",
    desc: "通过代理运行 dev 脚本",
  },
  {
    cmd: "portless",
    desc: "在 monorepo 根目录运行：运行所有工作区包",
  },
  {
    cmd: "portless -- [args...]",
    desc: "把 -- 之后的参数传给脚本（monorepo 根目录传给每个应用）",
  },
  {
    cmd: "portless run [--name <name>] [--prefix <label>] [--no-worktree] [cmd] [args...]",
    desc: "推断名称，通过代理运行命令（可重复 --name 绑定多个主机名）",
  },
  {
    cmd: "portless get <name>",
    desc: "打印服务的 URL（用于跨服务引用）",
  },
  {
    cmd: "portless get <name> --json",
    desc: "以 JSON 打印输入名称、主机名与 URL（匹配到活动路由时包含 port）",
  },
  {
    cmd: "portless env [name] [VAR=name...] [--no-worktree] [--json]",
    desc: "为兄弟进程（如 Vitest、Playwright）导出 CA 信任、LAN 模式与服务 URL",
  },
  {
    cmd: "portless <name> <cmd> [args...]",
    desc: "在 https://<name>.localhost 运行应用",
  },
  {
    cmd: "portless alias <name> <port>",
    desc: "注册一条静态路由（例如用于 Docker）",
  },
  {
    cmd: "portless alias <name> <port> --force",
    desc: "覆盖已有路由，并停止冲突的应用",
  },
  {
    cmd: "portless alias <name> <port> --tld <tld>",
    desc: "只在指定 TLD 上注册别名（可重复或逗号分隔）",
  },
  {
    cmd: "portless alias <name> <port> --upstream https",
    desc: "别名指向回环上的 HTTPS 服务，保留传入的 Host 头",
  },
  {
    cmd: "portless alias <name> <port> --upstream https://api.internal",
    desc: "别名指向 HTTPS 上游，并用该 authority 覆盖 Host 与 SNI",
  },
  {
    cmd: "portless alias --remove <name>",
    desc: "移除一条静态路由",
  },
  {
    cmd: "portless alias --remove <name> --tld <tld>",
    desc: "只移除指定 TLD 的静态路由",
  },
  {
    cmd: "portless compose up [args...]",
    desc: "运行 Docker Compose 项目，每个发布 HTTP 端口的服务获得 <service>.<project>.localhost 路由",
  },
  {
    cmd: "portless compose down [args...]",
    desc: "停止 Compose 项目并移除其路由",
  },
  {
    cmd: "portless list",
    desc: "显示活动路由和运行时长",
  },
  {
    cmd: "portless list --json",
    desc: "以 JSON 打印路由（含 upstream 与隧道字段）",
  },
  {
    cmd: "portless doctor",
    desc: "检查代理、路由、DNS 以及 CA 信任",
  },
  {
    cmd: "portless doctor --json",
    desc: "以 JSON 打印诊断报告（存在失败项时退出码为 1）",
  },
  {
    cmd: "portless trust",
    desc: "将本地 CA 添加到系统信任存储（Linux 同时更新 Chrome/Chromium NSS）",
  },
  {
    cmd: "portless trust --device",
    desc: "通过局域网临时路径与二维码向手机等设备分发本地 CA 证书（持续 10 分钟）",
  },
  {
    cmd: "portless clean",
    desc: "预览并确认后移除状态、服务、CA 信任项以及 hosts 区块",
  },
  {
    cmd: "portless clean --yes",
    desc: "跳过确认执行清理（CI 或无终端时必需，-y 等效）",
  },
  {
    cmd: "portless prune",
    desc: "清理崩溃会话遗留的过期路由、共享与孤立进程（run 启动时也会执行）",
  },
  {
    cmd: "portless prune --force",
    desc: "对上次清理中记录存活的进程成员发送 SIGKILL",
  },
  {
    cmd: "portless hosts sync",
    desc: "将路由与 /etc/hosts 对齐（修复 Safari）",
  },
  {
    cmd: "portless hosts clean",
    desc: "从 /etc/hosts 移除 portless 条目",
  },
  {
    cmd: "portless completion <bash|zsh|fish>",
    desc: "打印 bash、zsh 或 fish 的 Shell 自动补全脚本",
  },
  {
    cmd: "portless mcp [--tools <profiles>]",
    desc: "启动 stdio MCP 服务器，供 Agent 查询路由、导出环境变量、管理别名、控制代理并诊断",
  },
  {
    cmd: "portless proxy start",
    desc: "启动 HTTPS 代理（端口 443，守护进程）",
  },
  {
    cmd: "portless proxy start --no-tls",
    desc: "不启用 HTTPS 启动（端口 80）",
  },
  {
    cmd: "portless proxy start --lan",
    desc: "以 LAN 模式启动（用于设备的 mDNS .local）",
  },
  {
    cmd: "portless proxy start -p 1355",
    desc: "在自定义端口启动（无需 sudo）",
  },
  {
    cmd: "portless proxy start --unprivileged",
    desc: "不用 sudo 在端口 80 上以纯 HTTP 启动（通配符绑定，仅回环对端）",
  },
  {
    cmd: "portless proxy start --foreground",
    desc: "以前台方式启动（用于调试）",
  },
  {
    cmd: "portless proxy start --wildcard",
    desc: "允许未注册子域名回退到父路由",
  },
  {
    cmd: "portless proxy stop",
    desc: "停止代理",
  },
  {
    cmd: "portless service install",
    desc: "操作系统启动时启动 HTTPS 代理",
  },
  {
    cmd: "portless service install --lan",
    desc: "以 LAN 模式启动服务",
  },
  {
    cmd: "portless service install --wildcard",
    desc: "在服务中持久化通配符路由",
  },
  {
    cmd: "portless service status",
    desc: "显示服务与代理状态",
  },
  {
    cmd: "portless service uninstall",
    desc: "移除开机启动服务",
  },
];

export const options = [
  { flag: "-p, --port <number>", desc: "代理端口（默认：443，使用 --no-tls 时为 80）。仅在绑定需要 root 时才请求 sudo；提权失败会报错退出而不是换端口" },
  { flag: "--no-tls", desc: "禁用 HTTPS（在端口 80 上使用纯 HTTP）" },
  { flag: "--https", desc: "强制启用 HTTPS（覆盖 PORTLESS_HTTPS=0；与 --unprivileged 搭配时在 443 上开启 HTTPS；与 --no-tls 同用退出码 2）" },
  { flag: "--lan", desc: "启用 LAN 模式（用于真实设备的 mDNS .local；doctor 中用于运行 LAN 检查）" },
  { flag: "--ip <address>", desc: "固定一个特定 LAN IP（禁用自动跟随；与 --lan 一起使用）" },
  { flag: "--cert <path>", desc: "使用自定义 TLS 证书" },
  { flag: "--key <path>", desc: "使用自定义 TLS 私钥" },
  { flag: "--foreground", desc: "以前台方式运行代理，而非守护进程" },
  { flag: "--tld <tld>", desc: "使用自定义 TLD 代替 .localhost；重复以使用多个；portless alias 中可重复或逗号分隔以仅覆盖指定 TLD" },
  { flag: "--wildcard", desc: "允许未注册子域名回退到父路由" },
  { flag: "--unprivileged", desc: "不用 sudo 绑定 1024 以下端口（通配符绑定、仅回环对端，除非 --https 否则纯 HTTP）" },
  { flag: "--state-dir <path>", desc: "配合 service install 使用自定义状态目录" },
  { flag: "--script <name>", desc: "运行特定的 package.json 脚本（默认：dev；仅零参数模式与 portless run）" },
  { flag: "--app-port <number>", desc: "为应用使用固定端口（跳过自动分配；多应用启动时拒绝 PORTLESS_APP_PORT，请改用各应用的 appPort）" },
  { flag: "--quiet", desc: "隐藏启动状态行（横幅、代理状态、名称、主机名、前缀、端口与 Running 行）；应用 URL、警告、错误与多应用表格仍可见（同 PORTLESS_QUIET=1）" },
  { flag: "--no-stdin", desc: "忽略子进程的 stdin，适用于 Elixir、Phoenix、Erlang 等交互式 stdin 运行时" },
  { flag: "--port-var <name>", desc: "指定传递应用端口的环境变量名（默认：PORT；同 PORTLESS_PORT_VAR 或 portVar）" },
  { flag: "--host-var <name>", desc: "指定传递应用主机的环境变量名（默认：HOST；同 PORTLESS_HOST_VAR 或 hostVar）" },
  { flag: "--tailscale", desc: "在你的 Tailscale 网络（tailnet）上共享应用" },
  { flag: "--tailscale-port <port>", desc: "固定 Tailscale 共享端口（Serve 1–65535，Funnel 443/8443/10000）；隐含 --tailscale" },
  { flag: "--tailscale-service[=<name>]", desc: "暴露为 Tailscale Service（省略名称时使用应用基础名）" },
  { flag: "--funnel", desc: "通过 Tailscale Funnel 公开共享应用" },
  { flag: "--ngrok", desc: "通过 ngrok 公开共享应用" },
  { flag: "--ngrok-url <url>", desc: "固定自定义或静态 ngrok URL；隐含 --ngrok" },
  { flag: "--netbird", desc: "通过 NetBird 共享应用" },
  { flag: "--netbird-password <pw>", desc: "设置 NetBird 访问密码；隐含 --netbird" },
  { flag: "--netbird-pin <code>", desc: "设置 NetBird 访问 PIN 码；隐含 --netbird" },
  { flag: "--netbird-groups <csv>", desc: "设置逗号分隔的 NetBird 用户组；隐含 --netbird" },
  { flag: "--cloudflare", desc: "通过 Cloudflare Quick Tunnel 公开共享应用" },
  { flag: "--force", desc: "杀掉现有进程并接管其路由；portless alias 中覆盖已有路由并停止冲突应用" },
  { flag: "--name <name>", desc: "使用 <name> 作为应用名；在 portless run 中可重复指定以绑定多个主机名" },
  { flag: "--prefix <label>", desc: "设置 worktree 标签（空字符串表示无标签；仅 portless run）" },
  { flag: "--no-worktree", desc: "跳过 worktree 命名（支持裸模式、run、具名启动与 portless get；在 get 中还会跳过配置加载）" },
  { flag: "--device", desc: "仅 portless trust：通过二维码在局域网分发本地 CA 证书供手机等设备安装" },
  { flag: "--upstream <value>", desc: "别名后端：https、https://<host>[:<port>] 或 http://<host>[:<port>]（仅 portless alias）" },
  { flag: "--tools <profiles>", desc: "仅 portless mcp：选择 MCP 工具配置组（core、proxy、diagnostics、all，可用逗号分隔）" },
  { flag: "--json", desc: "以 JSON 输出（支持 portless list、get、env、doctor；MCP 工具同样支持）" },
  { flag: "--yes, -y", desc: "跳过确认（仅 portless clean；CI 或无终端时必需）" },
];

export const envVars = [
  { name: "PORTLESS_PORT=<number>", desc: "覆盖默认代理端口", group: "配置" },
  { name: "PORTLESS_APP_PORT=<number>", desc: "为应用使用固定端口（同 --app-port）", group: "配置" },
  { name: "PORTLESS_QUIET=1", desc: "隐藏启动状态行（同 --quiet）", group: "配置" },
  { name: "PORTLESS_PORT_VAR=<name>", desc: "重命名应用端口环境变量（同 --port-var，默认 PORT）", group: "配置" },
  { name: "PORTLESS_HOST_VAR=<name>", desc: "重命名应用主机环境变量（同 --host-var，默认 HOST）", group: "配置" },
  { name: "PORTLESS_HTTPS=0", desc: "禁用 HTTPS（同 --no-tls）", group: "配置" },
  { name: "PORTLESS_LAN=1", desc: "设置为 1 时启用 LAN 模式（自动检测 LAN IP）", group: "配置" },
  { name: "PORTLESS_LAN_IP=<address>", desc: "为 LAN 模式固定一个特定 LAN IP", group: "配置" },
  { name: "PORTLESS_TLD=<tld>[,<tld>]", desc: "使用一个或更多 TLD（例如 localhost,test）", group: "配置" },
  { name: "PORTLESS_PREFIX=<label>", desc: "设置 worktree 标签（空字符串表示无标签，同 --prefix）", group: "配置" },
  { name: "PORTLESS_WILDCARD=1", desc: "允许未注册子域名回退到父路由", group: "配置" },
  { name: "PORTLESS_SYNC_HOSTS=0", desc: "禁用 /etc/hosts 的自动同步（默认开启）", group: "配置" },
  { name: "PORTLESS_TAILSCALE=1", desc: "在你的 Tailscale 网络上共享应用（同 --tailscale）", group: "配置" },
  { name: "PORTLESS_TAILSCALE_PORT=<port>", desc: "固定 Tailscale Serve/Funnel 端口（同 --tailscale-port）", group: "配置" },
  { name: "PORTLESS_TAILSCALE_SERVICE=<1|name|0>", desc: "启用或指定 Tailscale Service 名称（同 --tailscale-service）", group: "配置" },
  { name: "PORTLESS_FUNNEL=1", desc: "通过 Tailscale Funnel 公开共享应用（同 --funnel）", group: "配置" },
  { name: "PORTLESS_NGROK=1", desc: "通过 ngrok 公开共享应用（同 --ngrok；设为 0 禁用）", group: "配置" },
  { name: "PORTLESS_NGROK_CUSTOM_URL=<url>", desc: "固定自定义或静态 ngrok URL（同 --ngrok-url）", group: "配置" },
  { name: "PORTLESS_NETBIRD=1", desc: "通过 NetBird 共享应用（设为 0 禁用）", group: "配置" },
  { name: "PORTLESS_NETBIRD_PASSWORD=<pw>", desc: "设置 NetBird 访问密码（隐含 --netbird）", group: "配置" },
  { name: "PORTLESS_NETBIRD_PIN=<code>", desc: "设置 NetBird 访问 PIN 码（隐含 --netbird）", group: "配置" },
  { name: "PORTLESS_NETBIRD_GROUPS=<csv>", desc: "设置逗号分隔的 NetBird 用户组（隐含 --netbird）", group: "配置" },
  { name: "PORTLESS_UNPRIVILEGED=1", desc: "不用 sudo 绑定 1024 以下端口（同 --unprivileged）", group: "配置" },
  { name: "PORTLESS_CLOUDFLARE=1", desc: "通过 Cloudflare Quick Tunnel 公开共享应用（同 --cloudflare）", group: "配置" },
  { name: "PORTLESS_STATE_DIR=<path>", desc: "覆盖状态目录", group: "配置" },
  { name: "PORTLESS=0", desc: "绕过代理，直接运行命令（使用默认端口；get、list 等命令仍正常运行）", group: "配置" },
  { name: "PORT", desc: "子进程应监听的临时端口（可通过 portVar 重命名）", group: "注入到子进程" },
  { name: "HOST", desc: "通常为 127.0.0.1（LAN 模式下 Expo 以及 bun --bun 会省略；可通过 hostVar 重命名）", group: "注入到子进程" },
  { name: "PORTLESS_URL", desc: "主要公开 URL（例如 https://myapp.localhost）", group: "注入到子进程" },
  { name: "PORTLESS_URL_<APP>", desc: "Monorepo 启动时注入的各被代理应用 URL（基础名大写，点与连字符替换为下划线）", group: "注入到子进程" },
  { name: "PORTLESS_TAILSCALE_URL", desc: "应用的 Tailscale URL（当 --tailscale 生效时）", group: "注入到子进程" },
  { name: "PORTLESS_NGROK_URL", desc: "应用的 ngrok URL（当 --ngrok 生效时）", group: "注入到子进程" },
  { name: "PORTLESS_NETBIRD_URL", desc: "应用的 NetBird URL（当 --netbird 生效时）", group: "注入到子进程" },
  { name: "PORTLESS_CLOUDFLARE_URL", desc: "应用的 Cloudflare URL（当 --cloudflare 生效时）", group: "注入到子进程" },
  { name: "NODE_EXTRA_CA_CERTS", desc: "portless CA 的路径（当 HTTPS 生效时；若已设置则合并原有证书包）", group: "注入到子进程" },
];

export const configFields = [
  { field: "name", type: "string", def: "推断", desc: "基础应用名。Git worktree 前缀仍然生效。" },
  { field: "script", type: "string", def: '"dev"', desc: "要运行的 package.json 脚本名。" },
  { field: "appPort", type: "number", def: "自动", desc: "子进程的固定端口。" },
  { field: "portVar", type: "string", def: '"PORT"', desc: "传递应用端口的环境变量名。也可通过 --port-var 或 PORTLESS_PORT_VAR 设置。" },
  { field: "hostVar", type: "string", def: '"HOST"', desc: "传递应用主机的环境变量名。也可通过 --host-var 或 PORTLESS_HOST_VAR 设置。" },
  { field: "proxy", type: "boolean", def: "自动", desc: "是否经由代理路由。自动检测。" },
  { field: "apps", type: "object", def: "", desc: "工作区包的覆盖配置，以相对路径作为键。" },
  { field: "worktree", type: "object", def: "", desc: "Worktree 标签风格与主机名布局（prefix、hostnameTemplate、flat、base）。根配置为每个应用的默认值；apps 条目按键覆盖。" },
  { field: "turbo", type: "boolean", def: "true", desc: "设为 false 以使用直接派生，而不是 turborepo。" },
];

export const requirements = [
  { label: "Node.js", value: "24+" },
  { label: "Bun", value: "1.4.4+（可选，在 Bun 下运行 HTTPS 代理时需要）" },
  { label: "macOS", value: "" },
  { label: "Linux", value: "" },
  { label: "Windows", value: "" },
  { label: "Tailscale CLI", value: "可选" },
  { label: "ngrok CLI", value: "可选" },
  { label: "NetBird CLI", value: "可选" },
  { label: "cloudflared CLI", value: "可选" },
];
