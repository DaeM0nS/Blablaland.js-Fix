({w:2850,h:450,fps:12,bg:52479,classes:{"Map":15},
sym:{"0":{"t":3,"n":1,"f":[[]]},"1":{"t":5,"w":2850,"h":425,"u":"/data/media/2dbc6f1d1d1a52f2.jpg"},"2":{"t":1,"b":[0,0,2850,425],"d":[[[4,1,[20,0,0,20,0,0],0,0],"m57000 8500-57000 0 0-8500 57000 0 0 8500z"]]},"3":{"t":4,"r":[{"s":15,"c":2,"d":1,"m":[1,0,0,1,0,0]}]},"4":{"t":3,"n":1,"f":[[]]},"5":{"t":1,"b":[-4.55,-7.25,4.6,7.3],"d":[[[0,16711680,255],"m92-145 0 181-6 55q-9 25-31 40-22 15-58 15-42 0-65-24-23-24-23-69l54-7q1 25 8 35 9 15 28 15 19 0 27-10 8-12 8-46l0-185 58 0z"]]},"6":{"t":3,"n":1,"f":[[{"d":1,"c":5,"m":[1,0,0,1,0,0]}]]},"7":{"t":1,"b":[-15.5,-15.5,15.5,15.5],"d":[[[0,16711680,255],"m300 300-600 0 0-600 600 0 0 600z"],[0,"m300 300-600 0 0-600 600 0 0 600z",[20,[0,6710886,255],0,0,3,0]]]},"8":{"t":3,"n":1,"f":[[{"d":1,"c":7,"m":[1,0,0,1,0,0]}]]},"9":{"t":3,"n":1,"f":[[{"d":1,"c":3,"m":[1,0,0,1,0,0],"x":[0.6016,0.6016,0.6016,1,0,0,0,0]},{"d":3,"c":4,"m":[1,0,0,1,0,0],"n":"userContent"},{"d":5,"c":6,"m":[1,0,0,1,2276.2,328.45],"n":"jeton"},{"d":7,"c":8,"m":[1,0,0,1,747.15,103],"n":"monstre"},{"d":9,"c":8,"m":[1,0,0,1,1495.35,55.95],"n":"monstre"},{"d":11,"c":8,"m":[1,0,0,1,1709.4,85.95],"n":"monstre"},{"d":13,"c":8,"m":[1,0,0,1,1883.45,156],"n":"monstre"},{"d":15,"c":8,"m":[1,0,0,1,2217.55,109.95],"n":"monstre"},{"d":17,"c":8,"m":[1,0,0,1,2673.65,168],"n":"monstre"},{"d":19,"c":8,"m":[1,0,0,1,2447.6,103],"n":"monstre"}]]},"10":{"t":3,"n":1,"f":[[{"d":1,"c":9,"m":[1,0,0,1,0,0],"n":"plan_5"}]]},"11":{"t":3,"n":1,"f":[[]]},"12":{"t":1,"b":[0,112,2850,425],"d":[[[0,16737535,255],"m51445 7446q-44-713 541-713l5014 0 0 1767-5279 0q-249-613-276-1054zm-8992-726q1200-14 3133 0l1217 20q1307 20 1757 20 525 0 662 351 127 327-49 1062-42 177-127 327l-6935 0q-246-551-283-992-66-780 625-788zm-7507 1780q-235-521-314-925-131-663 226-764 660-186 2644-87l496 19q246 22 368 111 149 109 186 361 41 276-46 771-48 279-101 514l-3459 0zm-10016-1776 463 23q211 31 333 114 269 183 234 759-29 477-153 880l-10352 0q-286-534-412-939-198-635 81-740 335-125 2421-124 1159 1 3402 27l3983 0zm-16550-614 349-367q180-186 318-285 352-249 943-268l683-34q397-17 631 10 308 36 470 156 186 138 199 402 29 587-253 2776l-11720 0 0-1778 3756 7q3052 4 3368-4 405-9 622-109 252-117 634-506z"],[[0,16776960,255],"m20703 3960 707 0 780 10 0-10 9223 0 47 13q-7 150-144 268l-24-12q-83-43-159-63-175-42-367-33l-267 12-188 3-180 0-180-1-352-7 0-11-3566 19-3518-19 0 12-195 6-78 1-79-1-359 1-189-2-134-7-133-5q-192-11-367 33-59 14-130 48-94-41-154-96-71-64-77-132 37-17 83-27z"],[[0,16711680,255],"m22190 3960 0 10-780-10 20-1720 760 10 0 1710z"]]},"13":{"t":3,"n":1,"f":[[{"d":1,"c":12,"m":[1,0,0,1,0,0]}]]},"14":{"t":3,"n":1,"f":[[{"d":1,"c":11,"m":[1,0,0,1,0,0],"n":"environmentMap"},{"d":3,"c":13,"m":[1,0,0,1,0,0],"n":"surfaceMap"}]]},"15":{"t":3,"n":1,"f":[[{"d":1,"c":10,"m":[1,0,0,1,0,0],"n":"graphic"},{"d":3,"c":14,"m":[1,0,0,1,0,0],"n":"physic"}]]}},
code($,D){
$.cls(D,"map$mapContent$chariot$Chariot","map.mapContent.chariot.Chariot",0,[],S=>class map$mapContent$chariot$Chariot extends S{
constructor(){super();this.$_NBMAP=6;this.GB=null;this.OL=null;this.CH=null;this.SM=null;this.map=null;this.$_curIsLaby=false;this.camera=null;this.mainUser=null;this.targetMonsterList=null;this.cursor=null;this.OLMove=null;this.nbMap=null;this.disposeTimer=null;this.resChannel=null;this.Cible=null;this.MapFleche=null;this.Monstre=null;this.Jeton=null;this.CatchSnd=null;this.SndInGame=null;this.PopupResult=null;this.PopupSnd=null;this.SndInGameChannel=null;this.SndTir=null;this.SndImpact=null;this.$_lastTirAt=NaN;this.popup=null;this.jetonId=null;this.monsterList=null;this.jeton=null}
get NBMAP(){return this.$_NBMAP}set NBMAP(v){this.$_NBMAP=(v>>>0)}
get curIsLaby(){return this.$_curIsLaby}set curIsLaby(v){this.$_curIsLaby=(!!v)}
get lastTirAt(){return this.$_lastTirAt}set lastTirAt(v){this.$_lastTirAt=(+v)}
onDisposeTimerEvt(r1){
this.disposeWinner();
return;
}
enterFrameEvt(r1){let r2,r3,r4,t0,t1,s0,t2,t3;
b27:{r2=NaN;
r3=null;
r4=null;
t0=(!!this.jetonId);
t1=!t0;
s0=t0;
if(t1){break b27;}
t2=(!!this.jeton);
s0=t2;
}
b228:{if(!s0){break b228;}
r2=(+Math.sqrt((Math.pow((this.jeton.x-this.mainUser.x),2)+Math.pow((this.jeton.y-this.mainUser.y),2))));
if(!(r2<60)){break b228;}
this.jeton.parent.removeChild(this.jeton);
r3=$.n(this.SM);
r3.bitWriteUnsignedInt(this.GB.BIT_TYPE,8);
r3.bitWriteUnsignedInt(this.GB.BIT_STYPE,5);
r3.bitWriteUnsignedInt(this.GB.BIT_STYPE,1);
r3.bitWriteUnsignedInt(16,this.jetonId.v);
this.camera.blablaland.send(r3);
t3=$.n(this.CatchSnd);
r4=t3;
t3.play(0,0,$.n(D.flash$media$SoundTransform,(0.7*this.camera.quality.actionVolume)));
this.camera.userInterface.addLocalMessage("<span class='info'>Tu viens de trouver 1 Jeton Clown !</span>");
this.jeton=null;
this.jetonId=null;
}
return;
}
clearMonster(){let r1;
r1=(0>>>0);
l26:for(;;){if(r1<this.targetMonsterList.length){$.g(this.targetMonsterList,r1).dispose();
r1=((+r1+1)>>>0);
continue l26;}
this.targetMonsterList=[];
return;
}}
hitMonster(r1){let r2;
r2=$.n(this.SM);
r2.bitWriteUnsignedInt(this.GB.BIT_TYPE,8);
r2.bitWriteUnsignedInt(this.GB.BIT_STYPE,5);
r2.bitWriteUnsignedInt(this.GB.BIT_STYPE,2);
r2.bitWriteUnsignedInt(16,r1.id);
this.camera.blablaland.send(r2);
return;
}
mapOnStartMap(r1){let r2,r3,r4,r5,r6,r7,r8,t0,t1,s0,t2,t3,t4,t5,t6;
b397:{r2=null;
r3=null;
r4=0;
r5=undefined;
r6=0;
r7=0;
r8=null;
this.map=r1;
this.camera=this.map.camera;
this.clearMonster();
if(!this.curIsLaby){break b397;}
b133:{r2=this.map.graphic.plan_5.getChildByName("jeton");
if(!r2){break b133;}
b124:{if(!this.jetonId){break b124;}
this.jeton=$.n(this.Jeton);
r2.parent.addChild(this.jeton);
this.jeton.x=r2.x;
this.jeton.y=r2.y;
}
r2.parent.removeChild(r2);
}
r3=[];
r4=0;
l218:for(;;){if(r4<this.map.graphic.plan_5.numChildren){b192:{r2=this.map.graphic.plan_5.getChildAt(r4);
t4=$.is(r2,D.flash$display$Sprite);
t5=!t4;
s0=t4;
if(t5){break b192;}
t6=($.cast(r2,D.flash$display$Sprite).name=="monstre");
s0=t6;
}
b216:{if(!s0){break b216;}
r3.push(r2);
r2.parent.removeChild(r2);
r4=(r4-1|0);
}
r4=r4+1|0;
continue l218;}
if(!this.monsterList){break b397;}
r5=0;
l373:for(;;){b393:{t0=(r5<this.monsterList.length);
t1=!t0;
s0=t0;
if(t1){break b393;}
t2=(!!r3.length);
s0=t2;
}
if(s0){t3=(Math.round((Math.random()*9999999))|0);
r6=t3;
r7=((t3%r3.length)|0);
r8=$.n(this.Monstre);
this.map.graphic.plan_5.addChild(r8);
r8.x=$.g(r3,r7).x;
r8.y=$.g(r3,r7).y;
r8.id=$.g(this.monsterList,r4);
r8.init();
r3.splice(r7,1);
this.targetMonsterList.push(r8);
r5=(+r5+1);
continue l373;}
break b397;}}}
return;
}
mapOnInitMap(r1){let r2,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11,t12,t13;
b94:{r2=null;
this.map=r1;
this.camera=this.map.camera;
this.camera.scroller.scrollMode=2;
this.mainUser=this.camera.mainUser;
this.nbMap=({"v":(this.nbMap.v+1)});
this.camera.physic.addCloudTileColor(16776960);
this.curIsLaby=this.mapIsLaby(this.camera.mapId);
t0=this.curIsLaby;
t1=!t0;
s0=t0;
if(t1){break b94;}
t2=(!!this.SndInGame);
s0=t2;
}
b104:{t3=!s0;
if(t3){break b104;}
t4=(!this.SndInGameChannel);
s0=t4;
}
b147:{if(!s0){break b147;}
r2=$.n(this.SndInGame);
this.SndInGameChannel=r2.play(0,9999,$.n(D.flash$media$SoundTransform,(this.camera.quality.ambiantVolume*0.6)));
}
b161:{t5=(!!this.Cible);
t6=!t5;
s0=t5;
if(t6){break b161;}
t7=this.curIsLaby;
s0=t7;
}
b171:{if(!s0){break b171;}
this.setCible(1);
}
b185:{t8=(!this.OLMove);
t9=!t8;
s0=t8;
if(t9){break b185;}
t10=this.curIsLaby;
s0=t10;
}
b194:{if(!s0){break b194;}
this.setOLMove(true);
}
b211:{t11=this.curIsLaby;
t12=!t11;
s0=t11;
if(t12){break b211;}
t13=(!!this.mainUser.clientControled);
s0=t13;
}
b223:{if(!s0){break b223;}
this.camera.setClickUserState(false);
}
return;
}
mapOverLimit(r1,r2){let r4,r3,t0;
b28:{r4=0;
r3=false;
if(!this.camera){break b28;}
if(!this.camera.haveBlablaland()){break b28;}
r3=true;
}
b41:{if(r2.walker.clientControled){break b41;}
r3=false;
}
b197:{if(!r3){break b197;}
if(!(r2.walker.position.x>=this.map.mapWidth)){if(!(r2.walker.position.y>this.map.mapHeight)){break b197;}
this.mainUser.paused=true;
this.camera.userDie(" a fait une chute mortelle !!",13);
break b197;}
b146:{t0=(this.getNextMap()|0);
r4=t0;
if(t0!=129){r2.walker.position.x=0;
break b146;}
r2.walker.position.x=160;
r2.walker.position.y=270;
r2.walker.speed.x=1.5;
r2.walker.speed.y=-0.2;
}
this.camera.movePersoToMap(r4);
}
return;
}
mapOnFloorEvent(r1,r2){let t0,t1,s0,t2;
b23:{t0=(r2.newColor==16711680);
t1=!t0;
s0=t0;
if(t1){break b23;}
t2=(r2.walker==this.mainUser);
s0=t2;
}
b46:{if(!s0){break b46;}
this.mainUser.paused=true;
this.camera.userDie(" : il faut toujours regarder où on va :D",13);
}
return;
}
getNextMap(){let r1;
r1=(0>>>0);
if(this.nbMap.v!=(this.NBMAP-1)){if(this.nbMap.v!=this.NBMAP){l74:for(;;){r1=(((this.GB.serverTime%5)+491)>>>0);
if(r1==this.camera.mapId){continue l74;}
return (r1|0);
}}
return 129;
}
return 496;
}
mapOnNewUser(r1,r2,r3){let t0,t1,s0,t2;r3=(r3|0);
b17:{t0=(!r2.clientControled);
t1=!t0;
s0=t0;
if(t1){break b17;}
t2=this.curIsLaby;
s0=t2;
}
b27:{if(!s0){break b27;}
r2.alpha=0.3;
}
return;
}
onPopupClose(r1){
this.popup=null;
this.disposeWinner();
return;
}
onResChannelEvt(r1){let r3,r4,r5,r2,t0,t1,s1,t2;
b248:{r3=0;
r4=0;
r5=null;
r2=(this.resChannel.message.bitReadUnsignedInt(4)|0);
if(r2!=1){if(r2!=2){break b248;}
r4=(this.resChannel.message.bitReadUnsignedInt(10)|0);
t2=this.GB.mainApplication.winPopup.open(({"CLASS":this.camera.getClassByName("ui.PopupItemBase")}));
r5=t2;
t2.addEventListener("onClose",$.m(this,"onPopupClose"));
this.popup=$.n(this.PopupResult);
this.popup.win=r5;
this.popup.map=this.map;
this.popup.sndPopup=this.PopupSnd;
this.popup.result=r4;
r5.addChild(this.popup);
this.popup.init();
break b248;}
this.monsterList=[];
l75:for(;;){if(this.resChannel.message.bitReadBoolean()){r3=(this.resChannel.message.bitReadUnsignedInt(16)|0);
if(!r3){continue l75;}
this.monsterList.push(r3);
continue l75;}
b123:{r3=(this.resChannel.message.bitReadUnsignedInt(16)|0);
t0=!r3;
if(t0){s1=null;
break b123;}
t1=({"v":r3});
s1=t1;
}
this.jetonId=s1;
break b248;}}
return;
}
mapDispose(r1){let t0,s0,r2,t1,t2,t3;
b31:{this.clearMonster();
if(!this.camera.nextMap){s0=0;
break b31;}
t0=(this.camera.nextMap.id|0);
s0=t0;
}
b56:{r2=(s0|0);
t1=(!r2);
t2=t1;
s0=t1;
if(t2){break b56;}
t3=(!this.mapIsLaby(r2,this.camera.nextMap.serverId));
s0=t3;
}
b87:{if(!s0){break b87;}
this.dispose();
if(r2!=129){this.disposeWinner();
break b87;}
this.disposeTimer.start();
}
return;
}
cursorDownEvt(r1){let r3,t0,t1,s0,t2,t3,t4,t5,t6,r2,t7,t8,t9,t10,t11,t12,t13,t14,t15,t16,t17;
b34:{r3=null;
t0=(this.camera.mouseX>0);
t1=!t0;
s0=t0;
if(t1){break b34;}
t2=(this.camera.mouseX<this.camera.screenWidth);
s0=t2;
}
b49:{t3=!s0;
if(t3){break b49;}
t4=(this.camera.mouseY>0);
s0=t4;
}
b68:{t5=!s0;
if(t5){break b68;}
t6=(this.camera.mouseY<this.camera.screenHeight);
s0=t6;
}
b85:{r2=(!!s0);
t7=!r2;
s0=r2;
if(t7){break b85;}
t8=$.m(this.camera,"cameraReady");
s0=t8;
}
b97:{t9=!s0;
if(t9){break b97;}
t10=this.mainUser.parent;
s0=t10;
}
b116:{t11=!s0;
if(t11){break b116;}
t12=(this.GB.cursor.referer==this);
s0=t12;
}
b133:{t13=(!!s0);
t14=!t13;
s0=t13;
if(t14){break b133;}
t15=(!this.mainUser.paused);
s0=t15;
}
b154:{t16=!s0;
if(t16){break b154;}
t17=(this.lastTirAt<(D.flash$utils$getTimer()-400));
s0=t17;
}
b265:{if(!s0){break b265;}
r3=$.n(this.MapFleche);
r3.SndTir=this.SndTir;
r3.SndImpact=this.SndImpact;
r3.camera=this.camera;
r3.chariot=this;
r3.xFrom=this.mainUser.x;
r3.yFrom=(this.mainUser.y-30);
r3.xTo=this.mainUser.parent.mouseX;
r3.yTo=this.mainUser.parent.mouseY;
this.mainUser.parent.addChild(r3);
r3.init();
this.lastTirAt=D.flash$utils$getTimer();
}
return;
}
setOLMove(r1){let r2,t0,t1,s0,t2,t3,t4,t5;r1=(!!r1);
b17:{r2=0;
t0=(!!r1);
t1=!t0;
s0=t0;
if(t1){break b17;}
t2=(!this.OLMove);
s0=t2;
}
b185:{if(!s0){b112:{t3=(!r1);
t4=!t3;
s0=t3;
if(t4){break b112;}
t5=(!!this.OLMove);
s0=t5;
}
if(!s0){break b185;}
r2=0;
l167:for(;;){b181:{if(r2<this.mainUser.overloadList.length){if($.g(this.mainUser.overloadList,r2)!=this.OLMove){r2=r2+1|0;
continue l167;}
this.mainUser.overloadList.splice(r2,1);
this.mainUser.updateOverloadCache();
break b181;}
}
this.OLMove=null;
break b185;}}
this.OLMove=$.n(this.OL,0,0);
this.OLMove.jumpStrength=true;
this.OLMove.jumpStrengthValue=0.3;
this.OLMove.walkSpeed=true;
this.OLMove.walkSpeedValue=0.5;
this.OLMove.walk=true;
this.OLMove.walkValue=1;
this.mainUser.overloadList.push(this.OLMove);
this.mainUser.updateOverloadCache();
}
return;
}
cibleEnterF(r1){let r2,t0,t1,s0,t2,t3,t4,t5,t6,t7,s1;
b111:{r2=false;
if(this.GB.cursor.referer!=this){this.setCible(0);
break b111;}
b46:{t0=(this.camera.mouseX>0);
t1=!t0;
s0=t0;
if(t1){break b46;}
t2=(this.camera.mouseX<this.camera.screenWidth);
s0=t2;
}
b61:{t3=!s0;
if(t3){break b61;}
t4=(this.camera.mouseY>0);
s0=t4;
}
b80:{t5=!s0;
if(t5){break b80;}
t6=(this.camera.mouseY<this.camera.screenHeight);
s0=t6;
}
b98:{r2=(!!s0);
t7=!r2;
if(t7){s1=(3>>>0);
break b98;}
s1=(1>>>0);
}
this.setCible(s1);
}
return;
}
setCible(r1){let t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10;r1=(r1>>>0);
b16:{t0=(r1==0);
t1=!t0;
s0=t0;
if(t1){break b16;}
t2=(!!this.cursor);
s0=t2;
}
b35:{if(!s0){break b35;}
this.GB.cursor.removeCursor(this);
this.cursor=null;
}
b72:{if(r1){break b72;}
this.GB.stage.removeEventListener("mouseDown",$.m(this,"cursorDownEvt"),false);
this.GB.mainApplication.removeEventListener("enterFrame",$.m(this,"cibleEnterF"),false);
}
b84:{t3=(!!r1);
t4=!t3;
s0=t3;
if(t4){break b84;}
t5=(!this.cursor);
s0=t5;
}
b139:{if(!s0){break b139;}
this.cursor=$.n(this.Cible);
this.GB.cursor.addCursor(this,this.cursor);
this.GB.stage.addEventListener("mouseDown",$.m(this,"cursorDownEvt"),false);
this.GB.mainApplication.addEventListener("enterFrame",$.m(this,"cibleEnterF"),false);
}
b153:{t6=(!!r1);
t7=!t6;
s0=t6;
if(t7){break b153;}
t8=(!!this.cursor);
s0=t8;
}
b168:{t9=!s0;
if(t9){break b168;}
t10=(!(this.cursor.currentFrame==r1));
s0=t10;
}
b180:{if(!s0){break b180;}
this.cursor.gotoAndStop(r1);
}
return;
}
disposeWinner(){
b32:{if(!this.resChannel){break b32;}
this.resChannel.dispose();
this.resChannel.removeEventListener("onMessage",$.m(this,"onResChannelEvt"));
this.resChannel=null;
}
this.disposeTimer.stop();
return;
}
dispose(){
b65:{this.clearMonster();
this.disposeTimer.stop();
this.setOLMove(false);
this.setCible(0);
this.camera.mapManagerUpdateQuality();
this.camera.setClickUserState(true);
$.del(this.mainUser.data,"CHARIOT");
if(!this.SndInGameChannel){break b65;}
this.SndInGameChannel.stop();
this.SndInGameChannel=null;
}
this.GB.mainApplication.removeEventListener("enterFrame",$.m(this,"enterFrameEvt"));
D.map$mapContent$chariot$Chariot.chariot=null;
return;
}
mapIsLaby(r1,r2=-1){let t0,t1,s0;r1=(r1|0);r2=(r2|0);
b23:{t0=(this.mapIsChariot(r1,r2)==1);
t1=!t0;
s0=t0;
if(t1){break b23;}
s0=(!(r1==490));
}
if(!s0){return false;
}
return true;
}
mapIsChariot(r1,r2=-1){let t0,t1,s0,t2,t3,t4;r1=(r1|0);r2=(r2|0);
b23:{t0=(r2== -1);
t1=t0;
s0=t0;
if(t1){break b23;}
t2=(r2==this.camera.blablaland.serverId);
s0=t2;
}
b49:{if(!s0){break b49;}
b43:{t3=(r1>=490);
t4=!t3;
s0=t3;
if(t4){break b43;}
s0=(r1<=496);
}
if(!s0){break b49;}
return true;
}
return false;
}
$ctor(r1){let r2,c0,r3;
let pc=0,ex;for(;;){try{switch(pc){case 0:r2=null;
super.$ctor();
this.map=r1;
this.camera=this.map.camera;
this.mainUser=this.camera.mainUser;
this.GB=this.camera.getClassByName("bbl.GlobalProperties");
this.OL=this.camera.getClassByName("fx.UserFxOverloadItem");
this.CH=this.camera.getClassByName("net.Channel");
this.SM=this.camera.getClassByName("net.SocketMessage");
this.GB.mainApplication.addEventListener("enterFrame",$.m(this,"enterFrameEvt"));
this.targetMonsterList=[];
this.resChannel=$.n(this.CH);
this.resChannel.id=4;
this.resChannel.addEventListener("onMessage",$.m(this,"onResChannelEvt"));
this.nbMap=({"v":0});
this.disposeTimer=$.n(D.flash$utils$Timer,2000);
this.disposeTimer.addEventListener("timer",$.m(this,"onDisposeTimerEvt"));
{pc=150;continue;}
case 150:r2=D.flash$utils$getDefinitionByName("Cible");
if(!r2){pc=169;continue;}
{pc=165;continue;}
case 165:this.Cible=r2;
{pc=169;continue;}
case 169:r2=D.flash$utils$getDefinitionByName("MapFlecheBase");
if(!r2){pc=189;continue;}
{pc=185;continue;}
case 185:this.MapFleche=r2;
{pc=189;continue;}
case 189:r2=D.flash$utils$getDefinitionByName("SndTir");
if(!r2){pc=208;continue;}
{pc=204;continue;}
case 204:this.SndTir=r2;
{pc=208;continue;}
case 208:r2=D.flash$utils$getDefinitionByName("SndInGame");
if(!r2){pc=227;continue;}
{pc=223;continue;}
case 223:this.SndInGame=r2;
{pc=227;continue;}
case 227:r2=D.flash$utils$getDefinitionByName("SndImpact");
if(!r2){pc=246;continue;}
{pc=242;continue;}
case 242:this.SndImpact=r2;
{pc=246;continue;}
case 246:r2=D.flash$utils$getDefinitionByName("PopupManoir");
if(!r2){pc=266;continue;}
{pc=262;continue;}
case 262:this.PopupResult=r2;
{pc=266;continue;}
case 266:r2=D.flash$utils$getDefinitionByName("SndPopup");
if(!r2){pc=286;continue;}
{pc=282;continue;}
case 282:this.PopupSnd=r2;
{pc=286;continue;}
case 286:r2=D.flash$utils$getDefinitionByName("Jeton");
if(!r2){pc=305;continue;}
{pc=301;continue;}
case 301:this.Jeton=r2;
{pc=305;continue;}
case 305:r2=D.flash$utils$getDefinitionByName("CatchSnd");
if(!r2){pc=324;continue;}
{pc=320;continue;}
case 320:this.CatchSnd=r2;
{pc=324;continue;}
case 324:r2=D.flash$utils$getDefinitionByName("Monstre");
if(!r2){pc=343;continue;}
{pc=339;continue;}
case 339:this.Monstre=r2;
{pc=343;continue;}
case 343:
{pc=361;continue;}
case 347:c0={};
c0.$1=ex;
{pc=361;continue;}
case 361:this.lastTirAt=0;
return;
}return;}catch(e){ex=$.err(e);if(pc>=150&&pc<343){pc=347;continue;}throw e;}}}
static chariot=null;
static constructMap(r1){
r1.mapWidth=(950*3);
r1.mapHeight=425;
r1.horizonHeight=425;
r1.lightEffect=false;
r1.fogEffect=false;
r1.skyLayer=false;
r1.rainEffect=false;
return;
}
static onStartMap(r1){
b14:{if(!D.map$mapContent$chariot$Chariot.chariot){break b14;}
D.map$mapContent$chariot$Chariot.chariot.mapOnStartMap(r1);
}
return;
}
static onInitMap(r1){let t0,t1,s0,t2,t3,r2,t4,t5,t6,t7;
b18:{t0=(!!r1.camera);
t1=!t0;
s0=t0;
if(t1){break b18;}
t2=(!!r1.camera.mainUser);
s0=t2;
}
b72:{if(!s0){break b72;}
b66:{t3=r1.camera.mainUser.data.CHARIOT;
r2=t3;
D.map$mapContent$chariot$Chariot.chariot=t3;
t4=r2;
r2=undefined;
if(t4){break b66;}
t5=r1.camera.mainUser.data;
t6=$.n(D.map$mapContent$chariot$Chariot,r1);
r2=t6;
t5.CHARIOT=t6;
t7=r2;
r2=undefined;
D.map$mapContent$chariot$Chariot.chariot=t7;
}
D.map$mapContent$chariot$Chariot.chariot.mapOnInitMap(r1);
}
return;
}
static onEnvironmentEvent(r1,r2){
return;
}
static onInteractivEvent(r1,r2){
return;
}
static onFloorEvent(r1,r2){
b15:{if(!D.map$mapContent$chariot$Chariot.chariot){break b15;}
D.map$mapContent$chariot$Chariot.chariot.mapOnFloorEvent(r1,r2);
}
return;
}
static onOverLimitEvent(r1,r2){
b15:{if(!D.map$mapContent$chariot$Chariot.chariot){break b15;}
D.map$mapContent$chariot$Chariot.chariot.mapOverLimit(r1,r2);
}
return;
}
static onDispose(r1){
b14:{if(!D.map$mapContent$chariot$Chariot.chariot){break b14;}
D.map$mapContent$chariot$Chariot.chariot.mapDispose(r1);
}
return;
}
static onNewUser(r1,r2,r3){r3=(r3|0);
b16:{if(!D.map$mapContent$chariot$Chariot.chariot){break b16;}
D.map$mapContent$chariot$Chariot.chariot.mapOnNewUser(r1,r2,r3);
}
return;
}
static onLostUser(r1,r2,r3){r3=(r3|0);
return;
}
},function(){
this.chariot=null;
return;
});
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
b41:{if(!this.camera){break b41;}
b30:{t0=(!!this.camera.haveBlablaland());
t1=!t0;
s0=t0;
if(t1){break b30;}
t2=(!!this.camera.mainUser);
s0=t2;
}
if(!s0){break b41;}
this.camera.teleportToRespawn();
}
return;
}
executeFxActivity(r1){let r2,t0,t1,s0,t2,t3,t4,t5,t6,t7,t8,t9,t10,t11;
b24:{r2=false;
if(!this.camera){break b24;}
if(!this.camera.haveBlablaland()){break b24;}
r2=true;
}
b40:{t0=(!!r1.certified);
t1=t0;
s0=t0;
if(t1){break b40;}
s0=(!r2);
}
b66:{t2=!s0;
if(t2){break b66;}
t3=(r1.eventType==10);
t4=t3;
s0=t3;
if(t4){break b66;}
t5=(r1.eventType==21);
s0=t5;
}
b82:{if(!s0){break b82;}
r1.walker.landdingFx(r1.lastSpeed);
}
b100:{if(r1.eventType!=40){break b100;}
r1.walker.startWalkFx();
}
b118:{if(r1.eventType!=41){break b118;}
r1.walker.stopWalkFx();
}
b136:{if(r1.eventType!=50){break b136;}
r1.walker.startGrimpeFx();
}
b154:{if(r1.eventType!=51){break b154;}
r1.walker.stopGrimpeFx();
}
b175:{t6=(r1.eventType==60);
t7=!t6;
s0=t6;
if(t7){break b175;}
t8=(!!r1.walker.clientControled);
s0=t8;
}
b187:{if(!s0){break b187;}
r1.walker.startSwimFx();
}
b208:{t9=(r1.eventType==61);
t10=!t9;
s0=t9;
if(t10){break b208;}
t11=(!!r1.walker.clientControled);
s0=t11;
}
b220:{if(!s0){break b220;}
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
onStartMap(){
D.map$mapContent$chariot$Chariot.onStartMap(this);
this.camera.addPreloadList(486);
super.onStartMap();
return;
}
onInitMap(){
D.map$mapContent$chariot$Chariot.onInitMap(this);
super.onInitMap();
return;
}
onEnvironmentEvent(r1){
D.map$mapContent$chariot$Chariot.onEnvironmentEvent(this,r1);
super.onEnvironmentEvent(r1);
return;
}
onInteractivEvent(r1){
D.map$mapContent$chariot$Chariot.onInteractivEvent(this,r1);
super.onInteractivEvent(r1);
return;
}
onFloorEvent(r1){
D.map$mapContent$chariot$Chariot.onFloorEvent(this,r1);
super.onFloorEvent(r1);
return;
}
onOverLimitEvent(r1){
D.map$mapContent$chariot$Chariot.onOverLimitEvent(this,r1);
super.onOverLimitEvent(r1);
return;
}
dispose(){
D.map$mapContent$chariot$Chariot.onDispose(this);
super.dispose();
return;
}
onNewUser(r1,r2){r2=(r2>>>0);
D.map$mapContent$chariot$Chariot.onNewUser(this,r1,r2);
super.onNewUser(r1,r2);
return;
}
onLostUser(r1,r2){r2=(r2>>>0);
D.map$mapContent$chariot$Chariot.onLostUser(this,r1,r2);
super.onLostUser(r1,r2);
return;
}
$ctor(){
super.$ctor();
D.map$mapContent$chariot$Chariot.constructMap(this);
return;
}
},0);
}})
