({w:950,h:425,fps:12,bg:52479,classes:{"Map":16},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/857b0ceb67a61aaa.png"},"2":{"t":1,"b":[0,0,950,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"3":{"t":3,"n":1,"f":[[]]},"4":{"t":5,"w":950,"h":425,"u":"/data/media/114dfcf0a03aad72.jpg","a":"/data/media/1c86144059141f46.png"},"5":{"t":1,"b":[0,0,950,425],"d":[[[4,4,[20,0,0,20,0,0],0,0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"6":{"t":1,"b":[0,0,950,425],"d":[[[1,[0,0.265289306640625,0.265289306640625,0,475,213.3],0,[[0,9764608,255],[114,41216,255],[255,15616,255]],0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0]}]]},"8":{"t":1,"b":[0,0,950,425],"d":[[[1,[0,-0.0732421875,-0.0732421875,0,475,349.95],0,[[0,0,255],[255,0,0]],0],"m19000 8500-19000 0 0-8500 19000 0 0 8500z"]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]},{"d":2,"c":3,"m":[1,0,0,1,0,0],"n":"userContent"},{"d":4,"c":5,"m":[1,0,0,1,0,0]},{"d":5,"c":7,"m":[1,0,0,1,0,0],"x":[1,1,1,0.6016,0,0,0,0],"bl":"layer"},{"d":7,"c":8,"m":[1,0,0,1,0,0]}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"11":{"t":1,"b":[0,0,950,425],"d":[[[0,255,255],"m0 0 19000 0 0 8500-19000 0 0-8500z"]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":11,"m":[1,0,0,1,0,0]}]]},"13":{"t":1,"b":[0,0,950,425],"d":[[[0,16711935,255],"m16750 3661-229-32-194-9q-213 24-317 46-157 33-243 87-86 54-198 31-80-17-202-84-103-58-248-50-157 9-439 96-245 76-365 56-39-6-102-30-74-28-119-39-213-52-318-64-181-22-242 31-83 70-237 107-191 45-457 26-229-16-360-202l-96-153q-55-86-110-125-99-70-405 39l-259 89q-150 45-256 45l-365-17q-173 1-449 97-294 103-690-40-298-107-556-306-368-283-747-20-147 102-653 250-567 156-754 216-124 40-242 34l-203-31q-270-53-515 24-330 104-584 69-216-30-449-176-186-117-378-100l-228 38-321 62q-336 57-672-141-224-131-408-345-143-168-364-231-286-83-709 4-397 81-709-31-107-38-227-109l-177-107q-130-73-283 33-19 14-144 113-96 78-173 121-156 87-354 53l0-2986 19000 0 0 2498q-149-19-266 6-127 27-187 102-80 102-180 145-115 51-320 55-191 5-267 120-46 70-66 240-13 105-138 191-199 116-349 216-179 120-477 88zm-16750 4619 19000 0 0 220-19000 0 0-220z"]]},"14":{"t":3,"n":1,"f":[[{"d":1,"c":13,"m":[1,0,0,1,0,0]}]]},"15":{"t":3,"n":1,"f":[[{"d":1,"c":12,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":14,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"16":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":15,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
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
onInitMap(){
this.camera.physic.addWaterTileColor(255);
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onStartMap(){
this.camera.addPreloadList(404);
this.camera.addPreloadList(436);
this.camera.addPreloadList(438);
super.onStartMap();
return;
}
onEnvironmentEvent(r1){
b18:{if(r1.newColor!=255){break b18;}
r1.walker.underWater=true;
}
b34:{if(r1.lastColor!=255){break b34;}
r1.walker.underWater=false;
}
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
this.camera.movePersoToMap(404);
break b154;}
r1.walker.position.x=(this.mapWidth-1);
this.camera.movePersoToMap(436);
break b154;}
r1.walker.position.x=0;
this.camera.movePersoToMap(438);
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
return;
}
},0);
}})
