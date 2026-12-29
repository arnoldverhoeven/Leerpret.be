# monteer.sh game : joins the shots and makes the four sizes, all with a silent sound track
g=$1; cd /home/claude/film/out/$g; rm -f lijst.txt; for n in $(cat orde.txt); do [ -f $n.mp4 ] || { echo "$g: $n is missing"; exit 1; }; echo "file $n.mp4" >> lijst.txt; done
ffmpeg -y -loglevel error -f concat -i lijst.txt -c copy alles.mp4; mkdir -p ../../klaar; O=../../klaar
A="-f lavfi -i anullsrc=r=48000:cl=stereo -shortest -c:a aac -b:a 256k"; X="-c:v libx264 -preset slow -pix_fmt yuv420p -r 30 -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart"
ffmpeg -y -loglevel error -i alles.mp4 $A -map 0:v -map 1:a \
 -filter_complex_threads 2 -vf crop=1920:886:0:157 $X -crf 18 -maxrate 12M -bufsize 20M -level 4.0 $O/${g}_iphone.mp4
ffmpeg -y -loglevel error -i alles.mp4 $A -map 0:v -map 1:a -vf crop=1600:1200:160:0 $X -crf 18 -maxrate 12M -bufsize 20M -level 4.0 $O/${g}_ipad.mp4
ffmpeg -y -loglevel error -i alles.mp4 $A -map 0:v -map 1:a -vf crop=1800:1200:60:0,scale=1920:1280:flags=lanczos $X -crf 18 -maxrate 14M -bufsize 24M $O/${g}_zoek.mp4
ffmpeg -y -loglevel error -i alles.mp4 $A -map 0:v -map 1:a -vf crop=1920:1080:0:60 $X -crf 17 -maxrate 16M -bufsize 28M $O/${g}_breed.mp4
for f in iphone ipad zoek breed; do echo $g $f $(ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,channels -of csv=p=0 $O/${g}_$f.mp4 | tr '\n' ' '); done
