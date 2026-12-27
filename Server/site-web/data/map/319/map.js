({w:600,h:425,fps:12,bg:52479,classes:{"Map":11},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":600,"h":425,"u":"/data/media/953762a59c4ebe03.jpg"},"2":{"t":1,"b":[0,0,600,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m0 0 12000 0 0 8500-12000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"6":{"t":1,"b":[72.75,250.65,173.75,421.25],"d":[[[0,65280,255],"m1625 5760-101-332q-69-227-69-213 0-139 39-180 36-37 129-11 33 9 235 88 193 75 357 118 137 42 380 70l413 41q227 25 331 59 136 44 136 120 0 113-24 175-17 45-60 86l-81 82q-49 63-85 163-76 212-177 303-36 32-47 60-16 42-16 141 0 99 35 182 35 82 35 263 0 145-30 270-30 125-30 142 0 67 65 180 65 112 65 200 0 156-69 344-115 314-356 314-427 0-545-205-50-86-63-232-7-77-7-298 0-37 70-151 70-113 70-127 0-61-43-141-42-79-106-140-47-46-56-129-10-103-34-147l-80-135q-51-91-51-144l-3-135q-1-81 3-135 3-49-49-129l-91-147q-24-53-49-134l-41-136z"]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0]}]]},"8":{"t":1,"b":[0,0,600,425],"d":[[[0,16711935,255],"m7622 7599q242-253 503-342 115-39 325-87 254-57 471-84l386-15q104-164 351-404 404-393 712-552 193-100 306-291l85-158q50-95 94-151 61-77 299-145 220-62 492-90l354-15 0 3235-12000 0 0-8500 229 0q5 73-3 171l-44 367q-27 218-12 322l0 5712q0 146 16 647 14 482 13 742l-1 115q222-30 727 26l2550 0 269-58 276-57 940 0q225 38 990 55 212 0 430-33l340-62 575-5q59-44 153-149l174-194z"],[[0,16776960,255],"m8028 6234 70-56 33-65q21-40 49-58 80-52 96-58 59-21 204-20l123 34q42 10 52 34l21 10q87 43 87 83 0 28-15 47-23 30-75 30-26 0-81-22l-52-22q-22 0-229 134-224 144-300 171l-140 55-148 60q-15 6-123 72l-112 62q-54 0-70-45l-5-45q0-72 117-132 73-38 283-127l154-76q0-19 61-66zm-4303-2525q-338-111-429-133-196-47-676-151-380-64-680-134-585-138-585-261 0-62 43-69 32-5 108 24l147 58q93 32 157 32l484 116q525 128 757 170 371 68 573 120 511 133 511 257 0 28-15 47-23 30-75 30l-320-106zm606 883q-30 33-81 33-77 0-224-89l-131-86q0-60 72-73 62-10 158 17 90 24 158 66 72 44 72 78 0 28-24 54z"],[[0,16711680,255],"m2349 5085 397 106q485 122 935 160l329 4 50 10 194-2 32-7q260-51 302-51 57 0 81 29l14 17q11 18 10 37 0 49-56 71l-239 56-149 1-209 49-590 0q-705-132-1387-305-1358-345-1358-575l2-23-2-3-10-39q0-53 32-67 14-124 159-24l141 112 129 100 363 127q222 78 411 117 179 37 419 100z"]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0]}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":10,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
this.camera.physic.addCloudTileColor(16711680);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(317);
this.camera.addPreloadList(320);
super.onStartMap();
return;
}
onEnvironmentEvent(r1){
b17:{if(r1.newColor!=65280){break b17;}
r1.walker.grimpe=true;
}
b32:{if(r1.lastColor!=65280){break b32;}
r1.walker.grimpe=false;
}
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
b86:{if(!s0){break b86;}
r1.walker.interactiv=0;
r1.walker.speed.x=0;
r1.walker.speed.y=0;
r1.walker.position.x=555;
r1.walker.position.y=140;
r1.walker.onFloor=false;
this.camera.movePersoToMap(317);
}
return;
}
onFloorEvent(r1){let t0,t1,s0,t2,t3,t4,t5;
b20:{t0=(r1.eventType<40);
t1=!t0;
s0=t0;
if(t1){break b20;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b66:{if(!s0){break b66;}
b43:{t3=(r1.newColor==16711680);
t4=!t3;
s0=t3;
if(t4){break b43;}
t5=(!(r1.eventType==21));
s0=t5;
}
if(!s0){r1.walker.interactiv=0;
break b66;}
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
b89:{if(!r2){break b89;}
if(!(r1.walker.position.x<0)){if(!(r1.walker.position.x>=this.mapWidth)){break b89;}
r1.walker.position.x=0;
this.camera.movePersoToMap(320);
break b89;}
this.camera.teleportToRespawn();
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
