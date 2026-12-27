({w:950,h:425,fps:12,bg:52479,classes:{"Map":10},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/3262ea0704a39cae.jpg"},"2":{"t":1,"b":[0,0,950,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"}]]},"5":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"6":{"t":3,"n":1,"f":[[]]},"7":{"t":1,"b":[0,353.25,950,425],"d":[[[0,16711935,255],"m14020 7383q320-52 759-22l0 438 1060 0 0-364 207-11q131 3 309 41 236 50 435 50 15 0 26 184l19 251 24 138q26 77 106 122 71 40 135 12 144-64 225-82l253-54q77-19 122-61 49-46 107-187 54-132 58-198 4-63-12-135l6-359-55 5 91-9 415-32 141-9q152-8 206 0l163 12 180 0 0 1387-19000 0 0-365 66 0q45-4 117-47 145-88 282-288l91-124q81-104 129-146 61-53 79-95l6-23q0 17-17 44 29-23 37-196l-42 8 123-24q299-54 614-86 905-95 1415 37 506 130 822 116 138-6 278-56 99-35 288-54 265-26 452 29 229 67 375 75 168 9 405-45 574-131 827-162 660-84 1123 47 188 54 264 116l9 10q-51-46-157-87 18 149 90 369-15-108 76-136-45 15-64 51-35 64 22 192l146 341q103 197 224 194l308-10 307-25q175-23 276-54 137-42 174-106 33-57 45-141 8-84 15-114l29-91 0-22 18-114 117-15 291 12 269 43q109 11 206-13l290-79q211-46 365-11l259 63q88 18 161 2 182-39 452-68 414-44 703-12l614 59q302 18 521-9 83-10 239-48 175-42 281-59z"],[[0,16776960,255],"m9252 7518-18 114-1 1q-7-25-48-28-92-5-151-29-67-28 66-41l6 0 67-8 79-10 0 1zm-1500-101q-91 28-76 136-72-220-90-369 106 41 157 87l7 6q27 27 45 63l33 44q6 20-43 26l-33 7zm-7004-149 42-8q-8 173-37 196 17-27 17-44 0-24-35-27l-235-10q-26-1-33-9-14-17 83-51l198-47zm17056-117 55-5-6 359-4-17q-23-94-64-118l-125-89q-87-65-110-71-139-35 5-40l249-19z"],[[0,16711680,255],"m15839 7435 0 364-1060 0 0-438 226 19 567 69 218-9 49-5z"]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":8,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":9,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
code($,D){
$.cls(D,"bbl$ExternalSecurity","bbl.ExternalSecurity",()=>D.flash$display$MovieClip,[],S=>class bbl$ExternalSecurity extends S{
$ctor(){
super.$ctor();
return;
}
static _securityInit=undefined;
static securityInit(){
D.flash$system$Security.allowDomain("*.niveau99.com");
D.flash$system$Security.allowDomain("*.blablaland.com");
D.flash$system$Security.allowDomain("niveau99.com");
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
constructor(){super();this.fxManager=null;this.planetSelector=null}
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){let r1,r2;
this.camera.addPreloadList(409);
this.camera.addPreloadList(407);
this.camera.addPreloadList(425);
r1=this.camera.getClassByName("fx.FxLoader");
r2=$.n(r1);
r2.addEventListener("onFxLoaded",$.m(this,"onFxLoaded"));
r2.loadFx(24);
super.onStartMap();
return;
}
onFxLoaded(r1){let r2;
r2=r1.currentTarget;
this.fxManager=$.n(r2.lastLoad.classRef);
return;
}
onInteractivEvent(r1){let r2,t0,t1,s0,t2,t3,t4;
b30:{r2=null;
t0=(r1.walker.interactiv==1001);
t1=!t0;
s0=t0;
if(t1){break b30;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b39:{t3=!s0;
if(t3){break b39;}
t4=(!!this.fxManager);
s0=t4;
}
b94:{if(!s0){break b94;}
r1.walker.interactiv=0;
r2=this.camera.getClassByName("bbl.GlobalProperties");
this.planetSelector=this.fxManager.getPlanetSelector(r2);
if(!this.planetSelector){break b94;}
this.planetSelector.addEventListener("onSelect",$.m(this,"onSelectPlanet"));
this.planetSelector.addEventListener("onClose",$.m(this,"onSelectorClose"));
}
return;
}
onSelectorClose(r1){
this.planetSelector=null;
return;
}
onSelectPlanet(r1){let r3,r4,r5,r2,t0,t1;
b104:{r3=null;
r4=null;
r5=undefined;
r2=(r1.currentTarget.data.selectedId|0);
if(!(r2>=0)){break b104;}
r3=this.camera.getClassByName("bbl.GlobalProperties");
t0=this.camera.getClassByName("net.SocketMessage");
r4=t0;
t1=$.n(t0);
r5=t1;
t1.bitWriteUnsignedInt(r3.BIT_TYPE,9);
r5.bitWriteUnsignedInt(r3.BIT_STYPE,1);
r5.bitWriteUnsignedInt(3,0);
r5.bitWriteUnsignedInt(r3.BIT_MAP_PLANETID,r2);
this.camera.blablaland.send(r5);
}
return;
}
onFloorEvent(r1){let t0,t1,s0,t2;
b20:{t0=(r1.eventType<40);
t1=!t0;
s0=t0;
if(t1){break b20;}
t2=(!!r1.walker.clientControled);
s0=t2;
}
b63:{if(!s0){break b63;}
if(r1.newColor!=16711680){r1.walker.interactiv=0;
if(!this.planetSelector){break b63;}
this.planetSelector.close();
break b63;}
r1.walker.interactiv=1001;
}
super.onFloorEvent(r1);
return;
}
dispose(){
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
b154:{if(!r2){break b154;}
if(!(r1.walker.position.x>=this.mapWidth)){if(!(r1.walker.position.x<0)){if(!(r1.walker.position.y<0)){if(!(r1.walker.position.y>=this.mapHeight)){break b154;}
break b154;}
r1.walker.position.y=(this.mapHeight-1);
this.camera.movePersoToMap(425);
break b154;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(407);
break b154;}
r1.walker.position.x=0;
this.camera.movePersoToMap(409);
}
return;
}
$ctor(){
super.$ctor();
this.gravity=0.6;
this.mapWidth=950;
this.mapHeight=425;
this.horizonHeight=425;
this.lightEffect=false;
this.fogEffect=false;
this.skyLayer=false;
this.rainEffect=false;
this.fxManager=null;
this.planetSelector=null;
return;
}
},0);
}})
