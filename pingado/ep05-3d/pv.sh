# pv.sh largura colunas lista1 [lista2..]
w=$1;c=$2;shift 2;rm -rf hv;for l in "$@"; do timeout 300 node rend.cjs $w $l hv 2>&1|head -5 & done; wait
ffmpeg -v error -y -pattern_type glob -i 'hv/*.jpg' -vf "scale=300:-1,tile=${c}x$(( ($(ls hv|wc -l)+c-1)/c ))" -frames:v 1 m.png
