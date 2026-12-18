#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# اسکریپت نصب خودکار اپلیکیشن «مسیر فلوچارت» کنار پروژه اولترا لایو
# مخزن گیت‌هاب: https://github.com/primeshock/flowchart-course-app
#
# قابلیت‌ها:
#   1. نصب تک‌خطی مستقیم از گیت‌هاب یا از پوشه محلی
#   2. مسیر فایل اختصاصی: /var/www/flowchart-course-app
#   3. مسیر URL اختصاصی: /flowchart/ (بدون هیچ تداخلی با پورت‌ها و روت‌های اولترا لایو)
#   4. اتصال خودکار و ایمن به کانفیگ Nginx اولترا لایو (با بکاپ و برگشت خودکار در صورت خطا)
#   5. رفع خودکار مشکل فوروارد دامنه به آی‌پی در Nginx + دریافت/تمدید اختیاری SSL
#   6. پشتیبانی از نصب مستقل روی پورت آزاد (پیش‌فرض 8742) با چک خودکار اشغال نبودن پورت
#
# نمونه اجراها:
#   نصب کنار اولترا لایو روی دامنه (پیشنهادی):
#     curl -fsSL https://raw.githubusercontent.com/primeshock/flowchart-course-app/main/install.sh | sudo bash -s -- --domain ultralive.ir
#
#   نصب کنار اولترا لایو + دریافت خودکار سرتیفیکیت SSL:
#     curl -fsSL https://raw.githubusercontent.com/primeshock/flowchart-course-app/main/install.sh | sudo bash -s -- --domain ultralive.ir --ssl
#
#   نصب مستقل روی پورت آزاد (بدون دست زدن به دامنه):
#     curl -fsSL https://raw.githubusercontent.com/primeshock/flowchart-course-app/main/install.sh | sudo bash -s -- --mode port --port 8742
# ==============================================================================

REPO_URL="${REPO_URL:-https://github.com/primeshock/flowchart-course-app.git}"
REPO_BRANCH="${REPO_BRANCH:-main}"
APP_NAME="flowchart-course-app"
INSTALL_DIR="/var/www/${APP_NAME}"
SNIPPET_PATH="/etc/nginx/snippets/flowchart-course.conf"
URL_PATH="/flowchart"

DOMAIN=""
MODE="auto"       # auto | domain | port
PORT="${PORT:-8742}"
ENABLE_SSL="false"
EMAIL=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)     DOMAIN="${2:-}"; shift 2 ;;
    --mode)       MODE="${2:-auto}"; shift 2 ;;
    --port)       PORT="${2:-8742}"; shift 2 ;;
    --ssl)        ENABLE_SSL="true"; shift ;;
    --email)      EMAIL="${2:-}"; shift 2 ;;
    -h|--help)
      echo "استفاده:"
      echo "  sudo bash install.sh --domain ultralive.ir [--ssl] [--email you@example.com]"
      echo "  sudo bash install.sh --mode port [--port 8742]"
      exit 0
      ;;
    *)
      echo "آرگومان ناشناخته: $1"
      exit 1
      ;;
  esac
done

echo "============================================================"
echo "  نصب خودکار «مسیر فلوچارت» (مسیر اختصاصی: ${URL_PATH}/)"
echo "============================================================"

if [[ "${EUID}" -ne 0 ]]; then
  echo "خطا: لطفاً اسکریپت را با دسترسی root (sudo) اجرا کنید."
  exit 1
fi

# ۱. دریافت یا کپی فایل‌های پروژه به /var/www/flowchart-course-app
SCRIPT_DIR=""
if [[ -n "${BASH_SOURCE[0]:-}" && -f "${BASH_SOURCE[0]}" ]]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi

REQUIRED_FILES=("index.html" "styles.css" "app.js" "course-data.js" "flowchart-engine.js")
TEMP_CLONE=""

cleanup() {
  if [[ -n "${TEMP_CLONE}" && -d "${TEMP_CLONE}" ]]; then
    rm -rf "${TEMP_CLONE}"
  fi
}
trap cleanup EXIT

SOURCE_DIR=""
if [[ -n "${SCRIPT_DIR}" && -f "${SCRIPT_DIR}/index.html" && -f "${SCRIPT_DIR}/app.js" ]]; then
  SOURCE_DIR="${SCRIPT_DIR}"
  echo "[1/5] استفاده از فایل‌های محلی در ${SOURCE_DIR} ..."
else
  echo "[1/5] دریافت آخرین نسخه از گیت‌هاب (${REPO_URL}) ..."
  if ! command -v git >/dev/null 2>&1; then
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::ForceIPv4=true update -qq
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::ForceIPv4=true install -y -qq git
  fi
  TEMP_CLONE="$(mktemp -d)"
  git clone --depth 1 --branch "${REPO_BRANCH}" "${REPO_URL}" "${TEMP_CLONE}" >/dev/null 2>&1
  SOURCE_DIR="${TEMP_CLONE}"
fi

mkdir -p "${INSTALL_DIR}"
for f in "${REQUIRED_FILES[@]}"; do
  if [[ ! -f "${SOURCE_DIR}/${f}" ]]; then
    echo "خطا: فایل ضروری ${f} پیدا نشد!"
    exit 1
  fi
  cp -f "${SOURCE_DIR}/${f}" "${INSTALL_DIR}/${f}"
done

chown -R www-data:www-data "${INSTALL_DIR}" 2>/dev/null || chown -R nginx:nginx "${INSTALL_DIR}" 2>/dev/null || true
chmod -R 755 "${INSTALL_DIR}"
echo "    فایل‌های پروژه در ${INSTALL_DIR} نصب شدند."

# ۲. اطمینان از نصب Nginx
if ! command -v nginx >/dev/null 2>&1; then
  echo "[2/5] Nginx نصب نیست؛ در حال نصب..."
  if command -v apt-get >/dev/null 2>&1; then
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::ForceIPv4=true update -qq
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::ForceIPv4=true install -y -qq nginx
  elif command -v dnf >/dev/null 2>&1; then
    dnf install -y -q nginx
  else
    echo "خطا: لطفاً Nginx را دستی نصب کنید."
    exit 1
  fi
else
  echo "[2/5] Nginx روی سرور فعال است."
fi

# ۳. ساخت snippet استاندارد و تمیز برای مسیر /flowchart/
echo "[3/5] نوشتن تنظیمات مسیر اختصاصی ${URL_PATH}/ ..."
mkdir -p /etc/nginx/snippets
cat > "${SNIPPET_PATH}" <<EOF
# مسیر اختصاصی اپلیکیشن آموزش فلوچارت — بدون تداخل با اولترا لایو
location = ${URL_PATH} {
    return 301 \$scheme://\$http_host${URL_PATH}/;
}

location ^~ ${URL_PATH}/ {
    alias ${INSTALL_DIR}/;
    index index.html;
    try_files \$uri \$uri/ ${URL_PATH}/index.html;

    location ~* \.(css|js|svg|png|jpg|jpeg|webp|woff2)$ {
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
EOF

is_port_free() {
  local p="$1"
  if command -v ss >/dev/null 2>&1; then
    ! ss -tuln | grep -qE "[:.]${p}[[:space:]]"
  else
    return 0
  fi
}

find_free_port() {
  local p="$1"
  while ! is_port_free "${p}"; do
    echo "    پورت ${p} اشغال است؛ بررسی پورت بعدی..." >&2
    p=$((p + 1))
  done
  echo "${p}"
}

# تابع اتصال ایمن به فایل Nginx اولترا لایو یا دامنه مشخص‌شده
attach_to_existing_nginx_site() {
  local target_file="$1"
  local dom="$2"
  local backup_file="${target_file}.bak.$(date +%Y%m%d_%H%M%S)"
  cp -a "${target_file}" "${backup_file}"
  echo "    بکاپ ایمن گرفته شد: ${backup_file}"

  # اگر ریدایرکت دستی به آی‌پی وجود داشت و دامنه داده شده، به دامنه اصلاح شود
  if [[ -n "${dom}" ]]; then
    sed -i -E "s|return 301 https?://[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+\\\$request_uri;|return 301 https://${dom}\$request_uri;|g" "${target_file}"
  fi

  # تزریق ایمن include فقط یک بار در بلوک server مربوط به دامنه (یا آخرین server روی 443/80)
  if ! grep -q "snippets/flowchart-course.conf" "${target_file}"; then
    python3 - "${target_file}" "${dom}" "${SNIPPET_PATH}" <<'PYEOF'
import sys, re

path, dom, snippet = sys.argv[1], sys.argv[2], sys.argv[3]
content = open(path, 'r', encoding='utf-8').read()
inc_line = f"    include {snippet};\n"

# ترجیحاً داخل بلوک server که server_name شامل دامنه است، قبل از اولین location قرار گیرد
inserted = False
if dom:
    pattern = re.compile(r'(server_name[^;]*' + re.escape(dom) + r'[^;]*;[\s\S]*?)(\n\s*location\s)', re.MULTILINE)
    new_content, count = pattern.subn(r'\1\n' + inc_line + r'\2', content, count=1)
    if count > 0:
        content = new_content
        inserted = True

if not inserted:
    # در غیر این صورت قبل از اولین location در فایل اضافه شود
    pattern = re.compile(r'(\n\s*location\s+/\s*\{)', re.MULTILINE)
    new_content, count = pattern.subn('\n' + inc_line + r'\1', content, count=1)
    if count > 0:
        content = new_content
        inserted = True

if not inserted:
    sys.exit(2)

open(path, 'w', encoding='utf-8').write(content)
PYEOF
  fi

  if nginx -t >/dev/null 2>&1; then
    systemctl reload nginx 2>/dev/null || service nginx reload
    echo "    مسیر ${URL_PATH}/ با موفقیت به ${target_file} متصل شد!"
    return 0
  else
    echo "    خطا در تست Nginx؛ بازگردانی خودکار بکاپ تا سرویس فعلی قطع نشود..."
    cp -a "${backup_file}" "${target_file}"
    nginx -t || true
    return 1
  fi
}

# ۴. تصمیم‌گیری هوشمند برای نحوه انتشار (کنار اولترا لایو / دامنه / پورت مستقل)
ATTACHED_SITE=""
USED_PORT=""

if [[ "${MODE}" != "port" ]]; then
  echo "[4/5] جست‌وجوی کانفیگ Nginx سایت اصلی (اولترا لایو / دامنه)..."

  CANDIDATE=""
  if [[ -f /etc/nginx/sites-available/ultralive ]]; then
    CANDIDATE="/etc/nginx/sites-available/ultralive"
  elif [[ -n "${DOMAIN}" ]]; then
    CANDIDATE="$(grep -RL "server_name.*${DOMAIN}" /etc/nginx/sites-available/ /etc/nginx/conf.d/ 2>/dev/null | head -n 1 || true)"
  fi

  if [[ -n "${CANDIDATE}" ]]; then
    echo "    فایل سایت فعال پیدا شد: ${CANDIDATE}"
    if attach_to_existing_nginx_site "${CANDIDATE}" "${DOMAIN}"; then
      ATTACHED_SITE="${CANDIDATE}"
    fi
  elif [[ -n "${DOMAIN}" ]]; then
    echo "    سایتی برای ${DOMAIN} وجود نداشت؛ ساخت کانفیگ تمیز برای ${DOMAIN} ..."
    CONF_PATH="/etc/nginx/sites-available/${APP_NAME}-${DOMAIN}.conf"
    cat > "${CONF_PATH}" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN} www.${DOMAIN};

    location = / {
        return 302 \$scheme://\$http_host${URL_PATH}/;
    }

    include ${SNIPPET_PATH};
}
EOF
    if [[ -d /etc/nginx/sites-enabled ]]; then
      ln -sf "${CONF_PATH}" "/etc/nginx/sites-enabled/${APP_NAME}-${DOMAIN}.conf"
    fi
    if nginx -t; then
      systemctl reload nginx 2>/dev/null || service nginx reload
      ATTACHED_SITE="${CONF_PATH}"
    else
      rm -f "${CONF_PATH}" "/etc/nginx/sites-enabled/${APP_NAME}-${DOMAIN}.conf"
      exit 1
    fi
  fi
fi

# اگر حالت port انتخاب شده یا هیچ دامنه/سایتی متصل نشد، روی پورت آزاد نصب کن
if [[ "${MODE}" == "port" || -z "${ATTACHED_SITE}" ]]; then
  SAFE_PORT="$(find_free_port "${PORT}")"
  USED_PORT="${SAFE_PORT}"
  echo "[4/5] راه‌اندازی مستقل روی پورت آزاد ${SAFE_PORT} (بدون تداخل با سایر پورت‌ها)..."

  CONF_PATH="/etc/nginx/sites-available/${APP_NAME}.conf"
  ENABLED_PATH="/etc/nginx/sites-enabled/${APP_NAME}.conf"
  if [[ ! -d /etc/nginx/sites-available ]]; then
    CONF_PATH="/etc/nginx/conf.d/${APP_NAME}.conf"
    ENABLED_PATH=""
  fi

  cat > "${CONF_PATH}" <<EOF
server {
    listen ${SAFE_PORT};
    listen [::]:${SAFE_PORT};
    server_name _;

    location = / {
        return 302 \$scheme://\$http_host${URL_PATH}/;
    }

    include ${SNIPPET_PATH};
}
EOF
  if [[ -n "${ENABLED_PATH}" ]]; then
    ln -sf "${CONF_PATH}" "${ENABLED_PATH}"
  fi

  if nginx -t; then
    systemctl reload nginx 2>/dev/null || service nginx reload
    if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
      ufw allow "${SAFE_PORT}/tcp" >/dev/null 2>&1 || true
    fi
  else
    rm -f "${CONF_PATH}" "${ENABLED_PATH}"
    echo "خطا در تست Nginx؛ فایل جدید حذف شد."
    exit 1
  fi
fi

# ۵. دریافت اختیاری SSL برای دامنه در صورت درخواست --ssl
if [[ "${ENABLE_SSL}" == "true" && -n "${DOMAIN}" ]]; then
  echo "[5/5] دریافت و تنظیم سرتیفیکیت SSL برای ${DOMAIN} ..."
  if ! command -v certbot >/dev/null 2>&1; then
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::ForceIPv4=true update -qq
    DEBIAN_FRONTEND=noninteractive apt-get -o Acquire::ForceIPv4=true install -y -qq certbot python3-certbot-nginx
  fi
  if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
    ufw allow 'Nginx Full' >/dev/null 2>&1 || true
  fi
  if [[ -n "${EMAIL}" ]]; then
    certbot --nginx --non-interactive --agree-tos --expand --email "${EMAIL}" -d "${DOMAIN}" -d "www.${DOMAIN}"
  else
    certbot --nginx --expand -d "${DOMAIN}" -d "www.${DOMAIN}"
  fi
else
  echo "[5/5] بررسی نهایی سرویس Nginx..."
  nginx -t
fi

echo ""
echo "============================================================"
echo "  نصب «مسیر فلوچارت» با موفقیت کامل شد!"
echo "============================================================"
echo "  مسیر فایل‌ها روی سرور: ${INSTALL_DIR}"
echo "  فایل snippet مسیر /flowchart/: ${SNIPPET_PATH}"
if [[ -n "${DOMAIN}" && -n "${ATTACHED_SITE}" ]]; then
  echo "  آدرس روی دامنه اصلی: https://${DOMAIN}${URL_PATH}/"
elif [[ -n "${ATTACHED_SITE}" ]]; then
  echo "  متصل‌شده به سایت: ${ATTACHED_SITE}"
  echo "  آدرس دسترسی: https://<YOUR_DOMAIN>${URL_PATH}/"
fi
if [[ -n "${USED_PORT}" ]]; then
  echo "  آدرس مستقل (پورت آزاد): http://<SERVER_IP>:${USED_PORT}${URL_PATH}/"
fi
echo "============================================================"
