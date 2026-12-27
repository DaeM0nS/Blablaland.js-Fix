({w:750,h:425,fps:12,bg:52479,classes:{"Map":13},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":950,"h":425,"u":"/data/media/773162870ed908d5.png"},"2":{"t":1,"b":[0,0,950,425],"d":[[[4,1,[20,0,0,20,0,0],0,1],"m0 0 19000 0 0 8500-19000 0 0-8500z"]]},"3":{"t":3,"n":1,"f":[[{"d":1,"c":2,"m":[1,0,0,1,0,0]}]]},"4":{"t":3,"n":1,"f":[[{"d":1,"c":3,"m":[1,0,0,1,0,0],"fl":[["glow",0,1,10,10,10,3,0,0]]}]]},"5":{"t":5,"w":950,"h":425,"u":"/data/media/4229b74c29bb6844.png"},"6":{"t":1,"b":[0,0,950,425],"d":[[[4,5,[20,0,0,20,0,0],0,1],"m0 0 19000 0 0 8500-19000 0 0-8500z"]]},"7":{"t":3,"n":1,"f":[[{"d":1,"c":6,"m":[1,0,0,1,0,0]}]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":4,"m":[1,0,0,1,0,0],"n":"plan_5"},{"d":3,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[]]},"10":{"t":1,"b":[-1.55,-3,749.7,425.65],"d":[[[0,16711935,255],"m14993 58 0 8454-1560 0-9128 0-2729 0-1606 0 0-204 0-8250 0-117 15023 0 0 117zm-1560 7956 0-7956-11857 0 0 7757 2313 0 874-727q2797-909 5413 0l1184 926 2073 0z"],[[0,16776960,255],"m11832 5853 4 2 39 11 7 10 2 3 4 2 7 0q16 2 52 14l5 10 3 9q526 268 983 637l0 14q-570-139-1004-565l-35 25q-52 29-115 29l-62-6-13-7q-6-13-6-78l2-22-2-26q0-39 45-56l82-5 2-1zm-871 465q704 277 1260 778 137-16 196-76 34-35 53-39 35-9 117 19l5 9q5 5 5 43 0 50-109 117-66 41-155 78l-227 0q-37-17-43-22-16-16-16-59l1-14q-226-78-467-270-412-329-632-560l12-4zm-6627-349q264-118 373 61l5 19q-425 184-863 238-411 154-752-1l-128-19 79-6q-71-37-138-88-28-20 25-29l552 60q429-77 847-235z"],[[0,16711680,255],"m7298 5782 322 0 40 15q18 12 18 53 0 42-20 59-8 7-38 16l-322 0q-36-14-41-19-17-16-17-59 0-42 20-55l38-10z"],[0,"m14993 58 0 8454-1560 0-9128 0-2729 0-1606 0 0-204 0-8250 0-117 15023 0 0 117-1560 0 0 7956 624 0 0 294-624 0 0 204m0-8454-11857 0 0 7757 2313 0 874-727q2797-909 5413 0l1184 926 2073 0m-9544-199 416 0 0 493 7041 0 0-294 14 0m-7055 294 0 204m-2729 0 0-204-1606 0m1606 0 0-493m9770 493 2087 0m-11857-8250-1606 0",[2,[0,16711935,255],0,0,3,0]],[0,"m6964 5460q481 357 962 0",[65,[0,16711680,255],0,0,3,0]]]},"11":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1.26666,0,0,1,0,0]}]]},"12":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,231.85,-3.25],"n":"environmentMap"},{"d":3,"c":11,"m":[0.99998,0,0,1,-1,0],"n":"surfaceMap"}]]},"13":{"t":3,"n":1,"f":[[{"d":1,"c":8,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":5,"c":12,"m":[1,0,0,1,0,0],"x":[1,1,1,0.5,0,0,0,0],"n":"physic"}]]}},
code($,D){
$.cls(D,"map$mapContent$prehistoire$Prehistoire","map.mapContent.prehistoire.Prehistoire",()=>D.flash$events$EventDispatcher,[],S=>class map$mapContent$prehistoire$Prehistoire extends S{
constructor(){super();this.map=null;this.fxLoader=null;this.fxManager=null}
init(){let r1;
b71:{r1=null;
if(this.map.camera.persistentData.PREHISTOIRE){this.map.camera.persistentData.PREHISTOIRE.starter=this;
break b71;}
r1=this.map.camera.getClassByName("fx.FxLoader");
this.fxLoader=$.n(r1);
this.fxLoader.addEventListener("onFxLoaded",$.m(this,"onFxLoaded"));
this.fxLoader.loadFx(24);
}
return;
}
onFxLoaded(r1){
this.fxManager=$.n(this.fxLoader.lastLoad.classRef);
this.fxManager.startPrehistoire(this.map,this);
return;
}
dispose(){
b20:{if(!this.fxLoader){break b20;}
this.fxLoader.removeEventListener("onFxLoaded",$.m(this,"onFxLoaded"));
}
return;
}
$ctor(){
super.$ctor();
return;
}
},0);
$.cls(D,"bbl$ExternalSecurity","bbl.ExternalSecurity",()=>D.flash$display$MovieClip,[],S=>class bbl$ExternalSecurity extends S{
$ctor(){
super.$ctor();
return;
}
static _securityInit=null;
static securityInit(){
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
b38:{if(!this.camera){break b38;}
b28:{t0=(!!this.camera.haveBlablaland());
t1=!t0;
s0=t0;
if(t1){break b28;}
t2=(!!this.camera.mainUser);
s0=t2;
}
if(!s0){break b38;}
this.camera.teleportToRespawn();
}
return;
}
executeFxActivity(r1){let r2,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11;
b25:{r2=false;
if(!this.camera){break b25;}
if(!this.camera.haveBlablaland()){break b25;}
r2=true;
}
b40:{t0=(!!r1.certified);
t1=t0;
s0=t0;
if(t1){break b40;}
s0=(!r2);
}
b64:{t2=!s0;
if(t2){break b64;}
t3=(r1.eventType==10);
t4=t3;
s0=t3;
if(t4){break b64;}
t5=(r1.eventType==21);
s0=t5;
}
b77:{if(!s0){break b77;}
r1.walker.landdingFx(r1.lastSpeed);
}
b92:{if(r1.eventType!=40){break b92;}
r1.walker.startWalkFx();
}
b107:{if(r1.eventType!=41){break b107;}
r1.walker.stopWalkFx();
}
b122:{if(r1.eventType!=50){break b122;}
r1.walker.startGrimpeFx();
}
b137:{if(r1.eventType!=51){break b137;}
r1.walker.stopGrimpeFx();
}
b155:{t6=(r1.eventType==60);
t7=!t6;
s0=t6;
if(t7){break b155;}
t8=(!!r1.walker.clientControled);
s0=t8;
}
b165:{if(!s0){break b165;}
r1.walker.startSwimFx();
}
b183:{t9=(r1.eventType==61);
t10=!t9;
s0=t9;
if(t10){break b183;}
t11=(!!r1.walker.clientControled);
s0=t11;
}
b193:{if(!s0){break b193;}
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
constructor(){super();this.prehistoire=null}
dispose(){
b15:{if(!this.prehistoire){break b15;}
this.prehistoire.dispose();
}
return;
}
onPrehistoireReady(r1){
this.dispatchEvent($.n(D.flash$events$Event,"onMapReady"));
return;
}
onInitMap(){
this.camera.physic.addCloudTileColor(16776960);
this.camera.physic.addCloudTileColor(16711680);
this.prehistoire=$.n(D.map$mapContent$prehistoire$Prehistoire);
this.prehistoire.addEventListener("onFxReady",$.m(this,"onPrehistoireReady"));
this.prehistoire.map=this;
this.prehistoire.init();
return;
}
onStartMap(){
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
b52:{if(!s0){break b52;}
if(r1.newColor!=16711680){r1.walker.interactiv=0;
break b52;}
r1.walker.interactiv=1005;
}
super.onFloorEvent(r1);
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
b58:{if(!s0){break b58;}
r1.walker.interactiv=0;
this.camera.movePersoToMap(810,({"POSITION":({"x":396,"y":364})}));
}
return;
}
onOverLimitEvent(r1){let r2;
b23:{r2=false;
if(!this.camera){break b23;}
if(!this.camera.haveBlablaland()){break b23;}
r2=true;
}
b35:{if(r1.walker.clientControled){break b35;}
r2=false;
}
b106:{if(!r2){break b106;}
if(!(r1.walker.position.x<0)){if(!(r1.walker.position.x>=this.mapWidth)){if(!(r1.walker.position.y>=this.mapHeight)){if(!(r1.walker.position.y<0)){break b106;}
break b106;}
break b106;}
break b106;}
}
return;
}
$ctor(){
super.$ctor();
this.mapWidth=950;
this.mapHeight=425;
this.horizonHeight=425;
this.skyLayer=false;
this.lightEffect=false;
this.fogEffect=false;
this.rainEffect=true;
return;
}
},0);
}})
