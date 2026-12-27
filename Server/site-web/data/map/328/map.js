({w:600,h:425,fps:12,bg:52479,classes:{"Map":12},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":600,"h":425,"u":"/data/media/547f4f4224263e26.jpg"},"2":{"t":1,"b":[0,0,600,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m0 0 12000 0 0 8500-12000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"},{"d":4,"c":4,"m":[1,0,0,1,0,0],"x":[1,1,1,0.5,0,0,0,0]}]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"7":{"t":1,"b":[0,0,600,425],"d":[[[0,255,255],"m0 8500 0-8500 12000 0 0 8500-12000 0z"]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":1,"b":[0,0,600,425],"d":[[[0,16711935,255],"m11255 0 745 0 0 8500-745 0 0-77q-30-19-61-112l-49-176q-38-133-38-297 0-95 28-159 10-22 62-101l25-44q43-12 67-121 16-76 16-131 0-39-15-117l-25-105-10-28 0-53-5-16-35-110q-30-67-55-216l-33-274q0-123 108-473l20-65 0-610-32-97q-10-37-19-213-7-144-7-195l4-97-1-1-50-122q-19-47-18-105l5-99-32-160q-33-154-33-312 0-36 5-51l0-191 5-67q0-115-42-226-43-112-43-143 0-75 43-228 42-153 42-250l-7-149-8-152q0-85 6-139l5-25-1-13q0-38 33-115l32-73-52-139q-53-143-53-274 0-55 33-177 32-121 32-147l-5-40 0-198q-10-17-10-37 0-193 84-410l58-143q25-66 26-100l0-2-6-20q-7-15-7-24 0-15 9-55l4-18 0-208zm-9558 1944q30 132 30 268 0 52-15 189-15 136-15 171 0 43 80 318 80 275 80 295 0 42-95 322-63 186-84 318 24-10 24 50l2 193q-5 110-41 180-109 212-153 261-59 64-166 64-53 0-89 16l-62 34q-96 50-319 50-165 0-319 61-178 72-178 178l25 151q25 146 25 285l-10 168q0 111 27 152 26 40 128 87l184-42q106-26 194-26l105 9 110-4 180 0q101 13 158 68l20 17q31-4 67 45l44 52q27 35 28 53l15 204-10 106q-10 72-10 97 0 72 40 178 40 106 40 212 0 34-30 185-30 150-30 269 0 47 10 144l10 144-7 23-8 22q0 37 19 99 19 62 19 145 0 24 34 75 33 51 33 110 0 74-35 300-31 199-65 260l-1687 0 0-8500 1330 0 0 82 68 161 86 158q57 102 58 161l0 159q0 95 5 159 2 32 34 161 31 122 31 158l-10 64q0 8 35 93 35 85 35 109 0 35-7 55l2 78q0 215 30 346z"]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0]}]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":10,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":11,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
code($,D){
$.cls(D,"bbl$ExternalSecurity","bbl.ExternalSecurity",()=>D.flash$display$MovieClip,[],S=>class bbl$ExternalSecurity extends S{
$ctor(){
super.$ctor();
return;
}
static _securityInit=undefined;
static securityInit(){
D.flash$system$Security.allowDomain("*.daemonline.com");
D.flash$system$Security.allowDomain("*.blablaland.com");
D.flash$system$Security.allowDomain("daemonline.com");
D.flash$system$Security.allowDomain("blablaland.com");
return;
}
},function(){
this._securityInit=this.securityInit();
return;
});
$.cls(D,"map$MapBase","map.MapBase",()=>D.bbl$ExternalSecurity,[],S=>class map$MapBase extends S{
constructor(){super();this.$_mapWidth=NaN;this.$_mapHeight=NaN;this.$_horizonHeight=NaN;this.$_fogEffect=true;this.$_skyLayer=true;this.$_lightEffect=true;this.$_rainEffect=true;this.$_rainEffectVolume=1;this.$_depthScrollEffect=true;this.$_walkSpeed=1;this.$_swimSpeed=1;this.$_jumpStrength=1;this.$_gravity=1;this.graphic=null;this.physic=null;this.camera=null}
get mapWidth(){return this.$_mapWidth}set mapWidth(v){this.$_mapWidth=(+v)}
get mapHeight(){return this.$_mapHeight}set mapHeight(v){this.$_mapHeight=(+v)}
get horizonHeight(){return this.$_horizonHeight}set horizonHeight(v){this.$_horizonHeight=(+v)}
get fogEffect(){return this.$_fogEffect}set fogEffect(v){this.$_fogEffect=(!!v)}
get skyLayer(){return this.$_skyLayer}set skyLayer(v){this.$_skyLayer=(!!v)}
get lightEffect(){return this.$_lightEffect}set lightEffect(v){this.$_lightEffect=(!!v)}
get rainEffect(){return this.$_rainEffect}set rainEffect(v){this.$_rainEffect=(!!v)}
get rainEffectVolume(){return this.$_rainEffectVolume}set rainEffectVolume(v){this.$_rainEffectVolume=(+v)}
get depthScrollEffect(){return this.$_depthScrollEffect}set depthScrollEffect(v){this.$_depthScrollEffect=(!!v)}
get walkSpeed(){return this.$_walkSpeed}set walkSpeed(v){this.$_walkSpeed=(+v)}
get swimSpeed(){return this.$_swimSpeed}set swimSpeed(v){this.$_swimSpeed=(+v)}
get jumpStrength(){return this.$_jumpStrength}set jumpStrength(v){this.$_jumpStrength=(+v)}
get gravity(){return this.$_gravity}set gravity(v){this.$_gravity=(+v)}
dispose(){
return;
}
onInitMap(){
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
return;
}
onMeteoGenerated(){
return;
}
onNewUser(r1,r2){r2=(r2>>>0);
return;
}
onLostUser(r1,r2){r2=(r2>>>0);
return;
}
onOverLimitEvent(r1){
return;
}
onFloorEvent(r1){
this.executeFxActivity(r1);
return;
}
onEnvironmentEvent(r1){
return;
}
onInteractivEvent(r1){
return;
}
onSocketMessage(r1){
return;
}
onUserFxActivity(r1,r2,r3,r4,r5){r3=(r3>>>0);r4=(!!r4);r5=(!!r5);
return;
}
onMapFxActivity(r1,r2,r3,r4){r2=(r2>>>0);r3=(!!r3);r4=(!!r4);
return;
}
onChangeMapError(r1){let t0,t1,s0,t2;r1=(r1>>>0);
b34:{if(!this.camera){break b34;}
b25:{t0=(!!this.camera.haveBlablaland());
t1=!t0;
s0=t0;
if(t1){break b25;}
t2=(!!this.camera.mainUser);
s0=t2;
}
if(!s0){break b34;}
this.camera.teleportToRespawn();
}
return;
}
executeFxActivity(r1){let r2,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11;
b21:{r2=false;
if(!this.camera){break b21;}
if(!this.camera.haveBlablaland()){break b21;}
r2=true;
}
b36:{t0=(!!r1.certified);
t1=t0;
s0=t0;
if(t1){break b36;}
s0=(!r2);
}
b60:{t2=!s0;
if(t2){break b60;}
t3=(r1.eventType==10);
t4=t3;
s0=t3;
if(t4){break b60;}
t5=(r1.eventType==21);
s0=t5;
}
b73:{if(!s0){break b73;}
r1.walker.landdingFx(r1.lastSpeed);
}
b88:{if(r1.eventType!=40){break b88;}
r1.walker.startWalkFx();
}
b103:{if(r1.eventType!=41){break b103;}
r1.walker.stopWalkFx();
}
b118:{if(r1.eventType!=50){break b118;}
r1.walker.startGrimpeFx();
}
b133:{if(r1.eventType!=51){break b133;}
r1.walker.stopGrimpeFx();
}
b151:{t6=(r1.eventType==60);
t7=!t6;
s0=t6;
if(t7){break b151;}
t8=(!!r1.walker.clientControled);
s0=t8;
}
b161:{if(!s0){break b161;}
r1.walker.startSwimFx();
}
b179:{t9=(r1.eventType==61);
t10=!t9;
s0=t9;
if(t10){break b179;}
t11=(!!r1.walker.clientControled);
s0=t11;
}
b189:{if(!s0){break b189;}
r1.walker.stopSwimFx();
}
return;
}
$ctor(){
super.$ctor();
this.physic.visible=false;
return;
}
},0);
$.cls(D,"Map","Map",()=>D.map$MapBase,[],S=>class Map extends S{
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(327);
this.camera.addPreloadList(329);
super.onStartMap();
return;
}
onEnvironmentEvent(r1){let t0,t1,s0,t2,t3,t4,t5,t6,t7,t8;
b20:{t0=(r1.newColor==65280);
t1=t0;
s0=t0;
if(t1){break b20;}
t2=(r1.newColor==65456);
s0=t2;
}
b30:{if(!s0){break b30;}
r1.walker.grimpe=true;
}
b48:{t3=(r1.lastColor==65280);
t4=t3;
s0=t3;
if(t4){break b48;}
t5=(r1.lastColor==65456);
s0=t5;
}
b58:{if(!s0){break b58;}
r1.walker.grimpe=false;
}
b77:{t6=(r1.newColor==255);
t7=!t6;
s0=t6;
if(t7){break b77;}
t8=(!r1.walker.underWater);
s0=t8;
}
b87:{if(!s0){break b87;}
r1.walker.underWater=true;
}
b103:{if(r1.lastColor!=255){break b103;}
r1.walker.underWater=false;
}
return;
}
onOverLimitEvent(r1){let r2;
b21:{r2=false;
if(!this.camera){break b21;}
if(!this.camera.haveBlablaland()){break b21;}
r2=true;
}
b32:{if(r1.walker.clientControled){break b32;}
r2=false;
}
b102:{if(!r2){break b102;}
if(!(r1.walker.position.y>=this.mapHeight)){if(!(r1.walker.position.y<0)){break b102;}
r1.walker.position.y=(this.mapHeight-1);
this.camera.movePersoToMap(327);
break b102;}
r1.walker.position.y=0;
this.camera.movePersoToMap(329);
}
return;
}
$ctor(){
super.$ctor();
this.mapWidth=600;
this.mapHeight=425;
this.horizonHeight=425;
this.skyLayer=false;
this.lightEffect=false;
this.rainEffect=false;
this.fogEffect=false;
return;
}
},0);
}})
