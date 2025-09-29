#!/bin/bash
# usage: ./generate_hls.sh input.mp4 videoId
INPUT="$1"
VID="$2"
OUTDIR="./backend/hls/${VID}"
KEYDIR="./backend/keys"
mkdir -p "$OUTDIR" "$KEYDIR"

KEYFILE="${KEYDIR}/${VID}.key"
# generate 16 random bytes (binary)
openssl rand 16 > "${KEYFILE}"

# ffmpeg key info file: first line is URI that will appear in playlist, second line is local path where ffmpeg writes the key
KEYINFO="${KEYDIR}/${VID}.keyinfo"
echo "/api/keys/${VID}.key" > "$KEYINFO"
echo "$(pwd)/${KEYFILE}" >> "$KEYINFO"
echo "" >> "$KEYINFO"

# 720p variant
ffmpeg -y -i "$INPUT" -vf "scale=-2:720" -c:a aac -ar 48000 -b:a 128k -c:v h264 -preset fast -b:v 2500k -maxrate 2675k -bufsize 3750k -hls_time 6 -hls_key_info_file "$KEYINFO" -hls_segment_filename "${OUTDIR}/720p_%03d.ts" "${OUTDIR}/720p.m3u8"

# 360p variant
ffmpeg -y -i "$INPUT" -vf "scale=-2:360" -c:a aac -ar 48000 -b:a 96k -c:v h264 -preset fast -b:v 800k -maxrate 856k -bufsize 1200k -hls_time 6 -hls_key_info_file "$KEYINFO" -hls_segment_filename "${OUTDIR}/360p_%03d.ts" "${OUTDIR}/360p.m3u8"

# master playlist
cat > "${OUTDIR}/master.m3u8" <<EOL
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=3000000,RESOLUTION=1280x720
720p.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1000000,RESOLUTION=640x360
360p.m3u8
EOL

echo "HLS generated at ${OUTDIR}, key at ${KEYFILE}"
