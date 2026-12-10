# -*- coding: utf-8 -*-
"""生成单文件 HTML：内联数据 + 应用逻辑 + 动效增强层，零外部依赖（原生 Canvas 绘图）"""
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
tpl = (BASE / "template.html").read_bytes()
data = (BASE / "data" / "commodities.json").read_bytes()
app = (BASE / "data" / "app.js").read_bytes()

# anime.js v5 UMD（MIT），从本地 npm 包读取并内联，保持单文件离线可用
anime_src = BASE / "data" / "vendor" / "anime.umd.min.js"
anime = anime_src.read_bytes() if anime_src.exists() else b""
# 防止库源码中出现的 </script> 提前闭合 script 标签
anime = anime.replace(b"</script", b"<\\/script")

enhance = (BASE / "data" / "enhance.js").read_bytes()
enhance = enhance.replace(b"</script", b"<\\/script")

app_full = b"window.__COMMODITY_DATA__=" + data + b";\n" + app

# 注入顺序：先加载 anime 库，再注入数据+app，最后启动增强层
inject = (
    b"<script>\r\n" + anime + b"\r\n</script>\r\n"
    + b"<script>\r\n" + app_full + b"\r\n</script>\r\n"
    + b"<script>\r\n" + enhance + b"\r\n</script>"
)
html = tpl.replace(b"<script>\r\n/*__APP__*/\r\n</script>", inject)

out = BASE / "康波周期价格观测台.html"
out.write_bytes(html)
(BASE / "index.html").write_bytes(html)
print("生成:", out, "大小:", round(out.stat().st_size / 1024 / 1024, 2), "MB")
print("anime 内联:", len(anime), "bytes | enhance:", len(enhance), "bytes")
print("残留占位符:", b"__APP__" in html)
