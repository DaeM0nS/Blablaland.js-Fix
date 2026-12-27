({w:600,h:425,fps:12,bg:52479,classes:{"Map":10},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":600,"h":425,"u":"/data/media/ae72237ab65b0b3f.jpg"},"2":{"t":1,"b":[0,0,600,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m0 0 12000 0 0 8500-12000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"6":{"t":3,"n":1,"f":[[]]},"7":{"t":1,"b":[0,223.7,600,425],"d":[[[0,16711935,255],"m2684 8348 10-3 4 0 92-22 34-7q35-24 80-38l7-7 44-41 13-11q22-52 164-127 188-90 226-118l193-156q85-71 209-142 85-48 196-141 125-109 192-163 245-200 484-248l214-2 154-14 928 0 19 7 24 5q51 0 165-71l32-21q28-50 125-120 75-54 209-142 106-100 176-158 130-108 226-108l58-6 62-10 358-2q682 31 903 317 48 61 139 248 75 155 160 229 84 84 220 245 129 133 296 205 157 67 458 182 39 15 69 50l49 66q44 56 115 73 11-12 29-20 102-45 142-73 48-33 213-42l177-4 0-2 153 0q147-22 428 46l142 38q66-4 171 2l426 32 42-3 112-7 47-6 55-6q42 0 72 11l0 437-9316 0 0-152zm-1688 152-996 0 0-437 15 0 48 4 40 0 22 3 33 1 182 14 79 5q14 1 18 8l21 5q71 7 156 50l6 2q67 29 148 88l134 95q45 28 94 45l0 117z"],[[0,16776960,255],"m6800 5553q28 16 28 50 0 33-16 45-25 20-104 20l-183-12-159-34-452 0-342 62q-59 0-84-48l-12-48q0-52 58-89 74-47 226-55l256 0 213 19 245 27 230 2q25 20 96 61zm-1555-880q-40 46-95 29l-206-2-26-6-99 9-95 11-92 10-67-5-63-9-230-2-325-34-215-6q-47 0-64-30l-8-30q0-52 110-88 109-36 262-36l108 11 144 11 36-6 462-2q264-45 392-6 102 31 102 106 0 38-31 75z"],[[0,10027008,255],"m2228 5507q-17 17-66 19-183-8-386-8-181 0-254 19-73 19-202 19-104 0-132-30l-8-33q0-42 30-57 24-12 98-17 268-17 446-59 228-54 371-14 119 33 119 100 0 45-16 61z"],[[0,16711680,255],"m2684 8500-1688 0 0-117 41 13 251 0 57 4 63 2q127 0 152-15 24-15 120-15 112 0 217 24l177 46 212 0 377-88 21-6 0 152z"]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":8,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
this.camera.physic.addCloudTileColor(10027008);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(296);
this.camera.addPreloadList(299);
this.camera.addPreloadList(298);
super.onStartMap();
return;
}
onInteractivEvent(r1){let t0,t1,s0,t2;
b23:{t0=(r1.walker.interactiv==1005);
t1=!t0;
s0=t0;
if(t1){break b23;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b84:{if(!s0){break b84;}
r1.walker.interactiv=0;
r1.walker.speed.x=0;
r1.walker.speed.y=0;
r1.walker.position.x=84;
r1.walker.position.y=5;
r1.walker.onFloor=false;
this.camera.movePersoToMap(298);
}
return;
}
onFloorEvent(r1){let t0,t1,s0,t2,t3,t4,t5,t6,t7,t8;
b20:{t0=(r1.eventType<40);
t1=!t0;
s0=t0;
if(t1){break b20;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b101:{if(!s0){break b101;}
b43:{t3=(r1.newColor==16711680);
t4=!t3;
s0=t3;
if(t4){break b43;}
t5=(!(r1.eventType==21));
s0=t5;
}
if(!s0){b78:{t6=(r1.newColor==10027008);
t7=!t6;
s0=t6;
if(t7){break b78;}
t8=(!(r1.eventType==21));
s0=t8;
}
if(!s0){r1.walker.interactiv=0;
break b101;}
r1.walker.interactiv=1005;
break b101;}
r1.walker.interactiv=1005;
}
super.onFloorEvent(r1);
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
if(!(r1.walker.position.x<0)){if(!(r1.walker.position.x>=this.mapWidth)){break b102;}
r1.walker.position.x=0;
this.camera.movePersoToMap(299);
break b102;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(296);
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
