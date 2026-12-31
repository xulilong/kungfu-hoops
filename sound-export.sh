#!/bin/sh
# Build from the locally written scores. The optional argument is a picture-locked
# print of 两盏灯. Only its video stream may be used.
set -eu
cd "$(dirname "$0")"
out=.work/masters
mkdir -p "$out"
python3 score.py both "$out"
ffmpeg -nostdin -hide_banner -v error -y -i "$out/game.wav" -c:a libmp3lame -b:a 64k -ar 32000 -ac 2 -map_metadata -1 -metadata title='抢一步' -metadata artist='雪线之外工作室' "$out/fastbreak.mp3"
test "$(wc -c < "$out/fastbreak.mp3")" -lt 500000
cp "$out/fastbreak.mp3" dist/fastbreak.mp3
node build.cjs
node music-check.cjs
if [ "$#" -eq 0 ]; then exit 0; fi
video_hash() {
 ffmpeg -nostdin -v error -i "$1" -map 0:v:0 -c copy -f hash -hash sha256 -
}
master='SHA256=170cd27127220f763b92541e22dadab7deba48d77e98e2817f4835b72e6de693'
if [ "$(video_hash "$1")" != "$master" ]; then
 echo 'Expected the 1787-frame cut of 两盏灯.' >&2
 exit 1
fi
film="$out/功夫篮球-两盏灯-全新配乐版.mp4"
ffmpeg -nostdin -v error -y -i "$1" -i "$out/film.wav" -map 0:v:0 -map 1:a:0 -map_metadata -1 -map_chapters -1 -c:v copy -c:a aac -ar 48000 -b:a 224k -metadata title='功夫篮球 · 两盏灯' -metadata artist='雪线之外工作室' -movflags +faststart "$film"
test "$(video_hash "$film")" = "$master"
ffmpeg -nostdin -v error -xerror -i "$film" -map 0:v:0 -map 0:a:0 -f null -
echo "$film"
