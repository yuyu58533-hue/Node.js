## 📦 翼龙面板 Node.js 环境部署指南 (内存 > 100MB)

### ✨ 核心特性

* **Argo隧道**：TCP/UDP双模切换、连接数可调；Cloudflare CDN边缘节点可见。
* **Hysteria2 直连（可选）**：`HY2_PORT` 留空不部署，填端口即在同一 sing-box 进程里加 hy2 入站，复用 TUIC 证书、密码为 UUID，无需新二进制；需单独一个 UDP 端口。
* **PaaS 探活**：`package.json` 有 `build: node --check index.js`（无 dist 产物）；index.js 另开最小 HTTP 服务监听 `0.0.0.0:$PORT`（默认 3000，`SERVER_PORT`/`PORT`），`GET /` 返回 200，`GET /sub` 返回纯 Base64 订阅；HY2/TUIC 端口不要和 HTTP 端口重合，Layero 等只暴露 HTTP 的平台上 HY2 留空、只走 Argo 临时隧道。
* **自适应**：自动识别容器内存，匹配最佳部署方案。
* **安全性**：自动生成 UUID/32位密码，重启复用。
* **优化**：6级自适应匹配 + 主动内存回收机制。


---

### 1. 临时隧道+TUIC部署流程

1. 将 `start.sh`、`index.js` 和 `package.json` 上传至面板服务器根目录。
2. 填入TUIC端口号；如需 Hysteria2，再填入一个不同的 `HY2_PORT`（留空不部署）。
3. 临时隧道协议切换http2/quic，连接数默认1。
4. 开机。

> [!NOTE]
> **临时隧道说明**  
> Cloudflare临时隧道默认优先单连接模式：连接数不超过1。

---

### 2. 固定隧道+TUIC部署流程

1. 将 `start.sh`、`index.js` 和 `package.json` 上传至面板服务器根目录。
2. 变量设置区域，填入 **固定隧道域名 (`ARGO_DOMAIN`)** 与 **Token (`ARGO_AUTH`)**。
3. 隧道协议可选 `http2`，并发连接数设为 `1~4`；或`quic`，并发连接数设为 `1`。
4. 填入TUIC端口号。
5. 开机。

> [!WARNING]
> **连接数建议**
1.  http2协议，并发连接数建议4以下。
2.  quic协议，建议将并发连接数设为 `1`（`ARGO_CONNECTIONS=1`），多条quic可能会引发机房QoS。
