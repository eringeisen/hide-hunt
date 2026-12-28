# mk.sh <map>: work out the light for a map and pack it
cd /home/claude/build; id=$1; exec 9>/tmp/bake.lock; flock 9
eval $(node -e "import('/home/claude/game/js/game/maps.js').then(({MAPS})=>{const m=MAPS['$id'],b=m.bake||{};console.log('SX='+m.SIZE.x,'SY='+m.SIZE.y,'SZ='+m.SIZE.z,'F=\"'+(b.sky?'-DSKY -DSUNK='+(b.sun).toFixed(2)+'f -DSKYK='+(b.skyk).toFixed(2)+'f':'')+' -DRR='+(b.rr||90)+'\"')})")
node mapout2.mjs $id; gcc -O3 -march=native -ffast-math -DSX=$SX -DSY=$SY -DSZ=$SZ $F -DIN="\"$id.txt\"" -DOUT="\"$id.raw\"" bake2.c -o bk_$id -lm -lpthread 2>/dev/null && time ./bk_$id && python3 pack2.py $SX $SY $SZ $id.raw $id- && cp lt.png lt_$id.png; rm -f $id.raw; ls -la ../game/media/world/$id-*
