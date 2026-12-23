cd "$(dirname "$0")"; T=1660; n=16; for i in $(seq 0 $((n-1))); do echo "$((T*i/n)):$((T*(i+1)/n)):1"; done | xargs -P4 -I{} node rend.cjs 1080 {} fr
ls fr | wc -l
