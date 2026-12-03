import { CodeBlock } from "../../components/CodeBlock";
import { DocSection, DocP, DocList, InlineCode, Callout, ExtLink } from "../../components/docs/DocPrimitives";

export function Sharing() {
  return (
    <div className="space-y-10">
      <DocSection id="lan" title="LAN 模式">
        <CodeBlock
          code={`portless proxy start --lan\nportless proxy start --lan --https\nportless proxy start --lan --ip 192.168.1.42`}
        />
        <DocP>
          <InlineCode>--lan</InlineCode> 显式将代理绑定到 IPv4 和 IPv6 未指定地址 <InlineCode>0.0.0.0</InlineCode> 和{" "}
          <InlineCode>::</InlineCode>，并切换到 mDNS 发现。这使得服务以 <InlineCode>&lt;name&gt;.local</InlineCode> 的形式供同一网络中的设备访问。
          portless 会自动检测你的 LAN IP 并自动跟随 Wi-Fi/IP 变化，但你可以用 <InlineCode>--ip &lt;address&gt;</InlineCode> 或导出{" "}
          <InlineCode>PORTLESS_LAN_IP</InlineCode> 固定另一个地址。在你的 shell 中设置 <InlineCode>PORTLESS_LAN=1</InlineCode>（0/1
          布尔值），可使代理每次启动时默认进入 LAN 模式。
        </DocP>
        <DocP>
          portless 在代理运行期间将 LAN 模式保存到 <InlineCode>proxy.lan</InlineCode>，但只有代理意外退出才会把它保留给自动启动。正常执行{" "}
          <InlineCode>portless proxy stop</InlineCode> 会清除它，因此下次启动使用当次的标志与 <InlineCode>PORTLESS_LAN</InlineCode>。用{" "}
          <InlineCode>PORTLESS_LAN=0</InlineCode> 可在单次启动中切回 <InlineCode>.localhost</InlineCode> 模式。如果代理已在运行且显式
          LAN/TLS/TLD 设置不同，portless 会发出警告并要求你先停止它。
        </DocP>
        <DocP>
          LAN 模式依赖于 portless 已经派生的系统 mDNS 工具：macOS 自带 <InlineCode>dns-sd</InlineCode>，而 Linux 使用来自{" "}
          <InlineCode>avahi-utils</InlineCode> 的 <InlineCode>avahi-publish-address</InlineCode>（通过{" "}
          <InlineCode>sudo apt install avahi-utils</InlineCode> 或你发行版的等效命令安装）。Windows 不支持 mDNS 发布，请改用{" "}
          <InlineCode>--tailscale</InlineCode>、<InlineCode>--ngrok</InlineCode>、<InlineCode>--netbird</InlineCode> 或{" "}
          <InlineCode>--cloudflare</InlineCode>。启用 HTTPS 时，可运行 <InlineCode>portless trust --device</InlineCode>{" "}
          生成二维码让手机等局域网设备安装本地 CA。mDNS 不解析通配符子域名，因此 LAN 模式下 <InlineCode>--wildcard</InlineCode> 仅对本机客户端生效。
        </DocP>
        <h3 className="pt-2 text-[16px] font-semibold text-white">框架注意事项</h3>
        <DocList>
          <li>
            <strong className="font-medium text-zinc-200">Next.js</strong>：将你的 <InlineCode>.local</InlineCode> 主机名添加到{" "}
            <InlineCode>allowedDevOrigins</InlineCode>。
          </li>
          <li>
            <strong className="font-medium text-zinc-200">Expo / React Native</strong>：portless 始终注入 <InlineCode>--port</InlineCode>。React
            Native 还会获得 <InlineCode>--host 127.0.0.1</InlineCode>。在 LAN 模式之外，Expo 会获得{" "}
            <InlineCode>--host localhost</InlineCode>；但在 LAN 模式下，portless 会让 Metro 保持默认的 LAN 主机行为，而不是强制{" "}
            <InlineCode>--host</InlineCode> 或 <InlineCode>HOST</InlineCode>。
          </li>
        </DocList>
        <CodeBlock
          label="next.config.js"
          code={`module.exports = {\n  allowedDevOrigins: ["myapp.local", "*.myapp.local"],\n}`}
        />
      </DocSection>

      <DocSection id="tailscale" title="Tailscale">
        <DocP>与 <ExtLink href="https://tailscale.com">Tailscale</ExtLink> 网络上的队友共享你的开发服务器：</DocP>
        <CodeBlock
          code={`portless myapp --tailscale next dev\n# -> https://myapp.localhost           (本地)\n# -> https://devbox.yourteam.ts.net    (tailnet)`}
        />
        <DocP>
          每个 <InlineCode>--tailscale</InlineCode> 应用以根挂载方式运行在各自的 Tailscale HTTPS 端口上，因此无需框架的{" "}
          <InlineCode>basePath</InlineCode> 配置。第一个应用获得端口 443，后续应用获得 8443、8444 等。
        </DocP>
        <CodeBlock
          code={`portless myapp --tailscale next dev     # -> https://devbox.ts.net\nportless api --tailscale pnpm start     # -> https://devbox.ts.net:8443`}
        />
        <DocP>
          使用 <InlineCode>--funnel</InlineCode> 通过{" "}
          <ExtLink href="https://tailscale.com/kb/1223/funnel/">Tailscale Funnel</ExtLink> 将开发服务器暴露到公共互联网：
        </DocP>
        <CodeBlock code={`portless myapp --funnel next dev\n# -> https://devbox.yourteam.ts.net    (公共)`} />
        <Callout>
          需要安装并连接 Tailscale CLI（<InlineCode>tailscale up</InlineCode>）。启用 MagicDNS 时需要 Tailscale HTTPS 证书；若关闭了 MagicDNS，
          <InlineCode>--tailscale</InlineCode> 会自动回退为在节点 Tailscale IP 上通过 TCP 提供 HTTP。Funnel 需要为 tailnet 与节点启用 MagicDNS、HTTPS 与 Funnel。
        </Callout>
        <DocP>
          使用 <InlineCode>--tailscale-port &lt;port&gt;</InlineCode> 或 <InlineCode>PORTLESS_TAILSCALE_PORT</InlineCode> 可固定共享端口（隐含{" "}
          <InlineCode>--tailscale</InlineCode>；Serve 支持 1–65535，Funnel 支持 443、8443、10000）。使用{" "}
          <InlineCode>--tailscale-service[=&lt;name&gt;]</InlineCode> 或 <InlineCode>PORTLESS_TAILSCALE_SERVICE</InlineCode> 可暴露为 Tailscale Service（
          <InlineCode>https://&lt;service&gt;.&lt;tailnet&gt;</InlineCode>，省略名称时使用应用基础名；需要 MagicDNS、HTTPS 与{" "}
          <InlineCode>--advertise-tags</InlineCode>，不可与 <InlineCode>--funnel</InlineCode> 或 <InlineCode>--tailscale-port</InlineCode> 同用）。
        </DocP>
        <DocP>
          在 Vite 中使用 Tailscale 或 Funnel 时，portless 会自动将活动共享主机名填入 <InlineCode>__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS</InlineCode>{" "}
          以便共享 URL 正常加载。在你的 shell 配置文件或 <InlineCode>.env</InlineCode> 中设置 <InlineCode>PORTLESS_TAILSCALE=1</InlineCode>{" "}
          可默认共享每个应用。<InlineCode>portless list</InlineCode> 会同时显示本地和 tailnet URL；若退出时清理 Tailscale 共享失败，portless 会保留过期路由以便{" "}
          <InlineCode>portless prune</InlineCode> 或后续 <InlineCode>portless clean</InlineCode> 重试。
        </DocP>
      </DocSection>

      <DocSection id="ngrok" title="ngrok">
        <DocP>通过 <ExtLink href="https://ngrok.com">ngrok</ExtLink> 将开发服务器暴露到公共互联网：</DocP>
        <CodeBlock
          code={`portless myapp --ngrok next dev\n# -> https://myapp.localhost           (本地)\n# -> https://abc123.ngrok.app          (公共)`}
        />
        <DocP>
          在你的 shell 配置文件或 <InlineCode>.env</InlineCode> 中设置 <InlineCode>PORTLESS_NGROK=1</InlineCode> 可默认启用（设为{" "}
          <InlineCode>0</InlineCode> 禁用）。使用 <InlineCode>--ngrok-url &lt;url&gt;</InlineCode> 或{" "}
          <InlineCode>PORTLESS_NGROK_CUSTOM_URL</InlineCode> 可固定自定义或静态 ngrok URL（隐含 <InlineCode>--ngrok</InlineCode>，并向{" "}
          <InlineCode>ngrok http</InlineCode> 传递 <InlineCode>--url</InlineCode>）；子进程会通过 <InlineCode>PORTLESS_NGROK_URL</InlineCode> 获得活动隧道地址。
          <InlineCode>portless list</InlineCode> 会同时显示本地和 ngrok URL，隧道会在应用退出时自动关闭。
        </DocP>
        <DocP>
          需要安装并已认证的 ngrok CLI。如果 ngrok 报告认证错误，运行 <InlineCode>ngrok config add-authtoken &lt;token&gt;</InlineCode>{" "}
          后重试。
        </DocP>
      </DocSection>

      <DocSection id="netbird" title="NetBird">
        <DocP>通过 NetBird 暴露你的开发服务器：</DocP>
        <CodeBlock code={`portless myapp --netbird next dev`} />
        <DocP>
          需先安装 NetBird CLI 并通过 <InlineCode>netbird up</InlineCode> 连接。<InlineCode>--netbird</InlineCode> 或{" "}
          <InlineCode>PORTLESS_NETBIRD=1</InlineCode> 会运行 <InlineCode>netbird expose</InlineCode>（<InlineCode>PORTLESS_NETBIRD=0</InlineCode>{" "}
          禁用）。portless 会让子服务保持绑定 <InlineCode>127.0.0.1</InlineCode>，在子进程中设置 <InlineCode>PORTLESS_NETBIRD_URL</InlineCode>，并记录隧道 PID 以便在退出时或通过{" "}
          <InlineCode>portless prune</InlineCode> 清理。
        </DocP>
        <DocP>
          使用 <InlineCode>--netbird-password &lt;pw&gt;</InlineCode>（<InlineCode>PORTLESS_NETBIRD_PASSWORD</InlineCode>）、
          <InlineCode>--netbird-pin &lt;code&gt;</InlineCode>（<InlineCode>PORTLESS_NETBIRD_PIN</InlineCode>）与{" "}
          <InlineCode>--netbird-groups &lt;csv&gt;</InlineCode>（<InlineCode>PORTLESS_NETBIRD_GROUPS</InlineCode>）可配置访问控制，每个选项均隐含{" "}
          <InlineCode>--netbird</InlineCode>。
        </DocP>
      </DocSection>

      <DocSection id="cloudflare" title="Cloudflare">
        <DocP>通过 Cloudflare Quick Tunnel 将开发服务器暴露到公共互联网，无需 Cloudflare 账号：</DocP>
        <CodeBlock
          code={`portless myapp --cloudflare next dev\n# -> https://<random>.trycloudflare.com  (公共)`}
        />
        <DocP>
          设置 <InlineCode>PORTLESS_CLOUDFLARE=1</InlineCode> 可默认启用。<InlineCode>portless list</InlineCode> 会显示 Cloudflare
          URL，应用会通过 <InlineCode>PORTLESS_CLOUDFLARE_URL</InlineCode> 获得该地址。可与 <InlineCode>--ngrok</InlineCode>、
          <InlineCode>--tailscale</InlineCode> 或 <InlineCode>--funnel</InlineCode> 组合使用。隧道会在应用退出时停止。
        </DocP>
        <Callout>
          Quick Tunnel 不支持 Server-Sent Events，最多允许 200 个在途请求，且每次运行都会获得新的 URL。需要 PATH 中存在{" "}
          <ExtLink href="https://developers.cloudflare.com/tunnel/downloads/">cloudflared</ExtLink> CLI。
        </Callout>
      </DocSection>
    </div>
  );
}
