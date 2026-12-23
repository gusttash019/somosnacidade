ffmpeg -v error -y -framerate 30 -i r/fr/%04d.jpg -i mix.wav -c:v libx264 -crf 23 -preset fast -maxrate 7M -bufsize 14M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart Pingado_EP04_3D.mp4
ffprobe -v error -show_entries stream=codec_name,nb_frames,duration -show_entries format=size -of compact Pingado_EP04_3D.mp4
ffmpeg -hide_banner -i Pingado_EP04_3D.mp4 -vf "scale=270:-2,blackdetect=d=0.1,freezedetect=n=-60dB:d=0.4" -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|freeze_|^ +I: |^ +Peak:"
echo FIM
