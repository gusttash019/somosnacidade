N=$(v/bin/python story.py info|cut -d' ' -f1);Q=$((N/8+1)); rm -f p*.mp4 parts.txt
seq 0 7|xargs -P4 -I{} sh -c 'a=$(({}*'$Q'));b=$((a+'$Q'));[ $b -gt '$N' ]&&b='$N';v/bin/python story.py part $a $b p{}.mp4'
for i in 0 1 2 3 4 5 6 7;do echo "file p$i.mp4">>parts.txt;done
ffmpeg -v error -y -f concat -safe 0 -i parts.txt -i mix.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest Pingado_EP01.mp4 && echo PRONTO
