rm -rf fr; mkdir fr
seq 0 15 | xargs -P4 -I{} sh -c 'a=$(( {}*123 )); b=$(( a+123 )); [ $b -gt 1965 ] && b=1965; node rend.cjs 1080 $a:$b:1 fr'
echo n $(ls fr|wc -l)
ffmpeg -v error -y -framerate 30 -i fr/%04d.jpg -i mix.wav -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart Pingado_EP01_3D.mp4
