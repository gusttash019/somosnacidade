rm -rf fr; for k in 0 1 2 3; do node rend.cjs 1080 $((k*90)):$((k*90+90)):1 fr & done; wait
echo n $(ls fr|wc -l); ffmpeg -v error -y -framerate 30 -i fr/%04d.jpg -i mix.wav -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart Pingado_TESTE_3D_v2.mp4
ffmpeg -v error -y -i Pingado_TESTE_3D_v2.mp4 -vf "fps=6,scale=160:-1,tile=14x6" -frames:v 1 m.png; ffprobe -v error -show_entries stream=codec_name,width,height,duration -of compact Pingado_TESTE_3D_v2.mp4
