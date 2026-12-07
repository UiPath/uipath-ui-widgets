import{c as x,s as w}from"./chunk-D0wQo0gH.js";import"./chunk-B_I09ALh.js";import{$ as De,$a as bl,Ar as Pe,Bi as W,Bs as mi,Ca as Z,Ct as Ft,Dl as xn$1,E as B,Ei as Un$1,Er as P,Fi as Vh,Fl as ya$1,Fr as QJt,Fs as lt,G as Cn$1,Gl as ze,Hl as z,Ht as Hbe,I as Btt,Ii as Vi,In as Kv,Ja as bO,Jc as ue,Ki as Wd,Kn as MD,Kr as Rt$1,Kt as Hi,L as CH,Ll as ym,Ls as m,M as Bh,Nl as y$1,No as fy,Nr as Pt,Ol as xo,Os as kt$1,Pn as Kr,Pr as Q,Qc as v,Qr as Si$1,Qs as oi,Ro as ga$1,Sa as Yv,Si as Ue,Sr as On$1,T as At,Ta as Zc,Tc as ro,To as fe,Tr as Ot,Tt as G,U as Ci$1,Ua as ae,Vn as Ln$1,Vo as gn,Vr as R,Vs as mn$1,Wl as zN,Wn as M,Wo as hS,Wr as Rd,Wt as He,X as DT,Xn as Mi$1,Xo as ho,Xt as Ht,Yc as un,Yi as Wi,Yo as hn$1,Za as be,Zc as ut,_i as U,_l as wn$1,ac as pS,ai as TH,at as E,b as Ae,bn as Jt,br as Ol,cl as vye,cr as Ne,da as Y,do as di$1,dr as Nn,ds as je,ea as Wst,ec as on$1,ei as Sm,el as vD,en as IC,er as Mt,f as AS,fi as Tnn,fn as J,fo as dn,gn as JXt,go as ei,gs as js,hl as we,ii as T,il as vf,ir as NS,jr as Pn$1,jt as Gi,ki as Ut,kl as xr,kn as Ki,ll as w$1,ln as Io,lr as Ni$1,mc as qc,mr as Ns,ms as jn$1,na as X4,ni as St,no as cA,nt as Dr,oo as ct,os as ix,pc as qa$1,q as Cv,qi as We$1,qo as he,qr as Ru,rl as ve,rt as Dt,s as $o,si as Te,sl as vv,ss as j,tc as os,to as c5,tt as Do,uo as de,ut as Ee,vn as Je$1,vr as Oe,vs as kH,wc as rn$1,xa as Yt,xi as Ud,xn as K,xs as kb,xt as Fo,yc as qn$1,yl as wr,z as Ca$1,za as _t,zc as te,zn as Le,zo as ge}from"./chunk-CFN9e94n.js";import{C as mr$1,S as gn$1,T as rm,_ as Pr,a as Ae$1,b as Ya$1,c as Sr,d as ga$2,f as mr,g as Ht$1,h as Er,l as Yo,m as El,o as Ge,p as $v,s as Re,u as ce,v as Qi,w as qi,x as _r,y as Xa$1}from"./main.js";var y=(function(e){return e[e.START=1]=`START`,e[e.END=2]=`END`,e})(y||{});var kt=(function(e){return e[e.ACTIVE=0]=`ACTIVE`,e[e.INACTIVE=1]=`INACTIVE`,e})(kt||{});var yi=new Q(`_MatSlider`);var We=new Q(`_MatSliderThumb`);var hn=new Q(`_MatSliderRangeThumb`);var $e=new Q(`_MatSliderVisualThumb`);var pn=(()=>{class e{_cdr=m(ct);_ngZone=m(ze);_slider=m(yi);_renderer=m(Yt);_listenerCleanups;discrete=!1;thumbPosition;valueIndicatorText;_ripple;_knob;_valueIndicatorContainer;_sliderInput;_sliderInputEl;_hoverRippleRef;_focusRippleRef;_activeRippleRef;_isHovered=!1;_isActive=!1;_isValueIndicatorVisible=!1;_hostElement=m(we).nativeElement;_platform=m(dn);ngAfterViewInit(){let t=this._slider._getInput(this.thumbPosition);t&&(this._ripple.radius=24,this._sliderInput=t,this._sliderInputEl=this._sliderInput._hostElement,this._ngZone.runOutsideAngular(()=>{let i=this._sliderInputEl,n=this._renderer;this._listenerCleanups=[n.listen(i,`pointermove`,this._onPointerMove),n.listen(i,`pointerdown`,this._onDragStart),n.listen(i,`pointerup`,this._onDragEnd),n.listen(i,`pointerleave`,this._onMouseLeave),n.listen(i,`focus`,this._onFocus),n.listen(i,`blur`,this._onBlur)]}))}ngOnDestroy(){this._listenerCleanups?.forEach(t=>t())}_onPointerMove=t=>{if(this._sliderInput._isFocused)return;let i=this._hostElement.getBoundingClientRect(),n=this._slider._isCursorOnSliderThumb(t,i);this._isHovered=n,n?this._showHoverRipple():this._hideRipple(this._hoverRippleRef)};_onMouseLeave=()=>{this._isHovered=!1,this._hideRipple(this._hoverRippleRef)};_onFocus=()=>{this._hideRipple(this._hoverRippleRef),this._showFocusRipple(),this._hostElement.classList.add(`mdc-slider__thumb--focused`)};_onBlur=()=>{this._isActive||this._hideRipple(this._focusRippleRef),this._isHovered&&this._showHoverRipple(),this._hostElement.classList.remove(`mdc-slider__thumb--focused`)};_onDragStart=t=>{t.button===0&&(this._isActive=!0,this._showActiveRipple())};_onDragEnd=()=>{this._isActive=!1,this._hideRipple(this._activeRippleRef),this._sliderInput._isFocused||this._hideRipple(this._focusRippleRef),this._platform.SAFARI&&this._showHoverRipple()};_showHoverRipple(){this._isShowingRipple(this._hoverRippleRef)||(this._hoverRippleRef=this._showRipple({enterDuration:0,exitDuration:0}),this._hoverRippleRef?.element.classList.add(`mat-mdc-slider-hover-ripple`))}_showFocusRipple(){this._isShowingRipple(this._focusRippleRef)||(this._focusRippleRef=this._showRipple({enterDuration:0,exitDuration:0},!0),this._focusRippleRef?.element.classList.add(`mat-mdc-slider-focus-ripple`))}_showActiveRipple(){this._isShowingRipple(this._activeRippleRef)||(this._activeRippleRef=this._showRipple({enterDuration:225,exitDuration:400}),this._activeRippleRef?.element.classList.add(`mat-mdc-slider-active-ripple`))}_isShowingRipple(t){return t?.state===ya$1.FADING_IN||t?.state===ya$1.VISIBLE}_showRipple(t,i){if(!this._slider.disabled&&(this._showValueIndicator(),this._slider._isRange&&this._slider._getThumb(this.thumbPosition===y.START?y.END:y.START)._showValueIndicator(),!(this._slider._globalRippleOptions?.disabled&&!i)))return this._ripple.launch({animation:this._slider._noopAnimations?{enterDuration:0,exitDuration:0}:t,centered:!0,persistent:!0})}_hideRipple(t){if(t?.fadeOut(),this._isShowingAnyRipple())return;this._slider._isRange||this._hideValueIndicator();let i=this._getSibling();i._isShowingAnyRipple()||(this._hideValueIndicator(),i._hideValueIndicator())}_showValueIndicator(){this._hostElement.classList.add(`mdc-slider__thumb--with-indicator`)}_hideValueIndicator(){this._hostElement.classList.remove(`mdc-slider__thumb--with-indicator`)}_getSibling(){return this._slider._getThumb(this.thumbPosition===y.START?y.END:y.START)}_getValueIndicatorContainer(){return this._valueIndicatorContainer?.nativeElement}_getKnob(){return this._knob.nativeElement}_isShowingAnyRipple(){return this._isShowingRipple(this._hoverRippleRef)||this._isShowingRipple(this._focusRippleRef)||this._isShowingRipple(this._activeRippleRef)}static ɵfac=function(i){return new(i||e)};static ɵcmp=(function(){let t=[`knob`],i=[`valueIndicatorContainer`];function n(a,c){if(a&1&&(y$1(0,`div`,2,1)(2,`div`,5)(3,`span`,6),R(4),w$1()()()),a&2){let d=E();v(4),De(d.valueIndicatorText)}}return Z({type:e,selectors:[[`mat-slider-visual-thumb`]],viewQuery:function(c,d){if(c&1&&Jt(Ca$1,5)(t,5)(i,5),c&2){let p;He(p=Ue())&&(d._ripple=p.first),He(p=Ue())&&(d._knob=p.first),He(p=Ue())&&(d._valueIndicatorContainer=p.first)}},hostAttrs:[1,`mdc-slider__thumb`,`mat-mdc-slider-visual-thumb`],inputs:{discrete:`discrete`,thumbPosition:`thumbPosition`,valueIndicatorText:`valueIndicatorText`},features:[_t([{provide:$e,useExisting:e}])],decls:4,vars:2,consts:[[`knob`,``],[`valueIndicatorContainer`,``],[1,`mdc-slider__value-indicator-container`],[1,`mdc-slider__thumb-knob`],[`matRipple`,``,1,`mat-focus-indicator`,3,`matRippleDisabled`],[1,`mdc-slider__value-indicator`],[1,`mdc-slider__value-indicator-text`]],template:function(c,d){c&1&&(W(0,n,5,1,`div`,2),Ee(1,`div`,3,0)(3,`div`,4)),c&2&&(K(d.discrete?0:-1),v(3),U(`matRippleDisabled`,!0))},dependencies:[Ca$1],styles:[`.mat-mdc-slider-visual-thumb .mat-ripple {
  height: 100%;
  width: 100%;
}

.mat-mdc-slider .mdc-slider__tick-marks {
  justify-content: start;
}
.mat-mdc-slider .mdc-slider__tick-marks .mdc-slider__tick-mark--active,
.mat-mdc-slider .mdc-slider__tick-marks .mdc-slider__tick-mark--inactive {
  position: absolute;
  left: 2px;
}
`],encapsulation:2})})()}return e})();var Qe=(()=>{class e{_ngZone=m(ze);_cdr=m(ct);_elementRef=m(we);_dir=m(ei,{optional:!0});_globalRippleOptions=m(Bh,{optional:!0});_trackActive;_thumbs;_input;_inputs;get disabled(){return this._disabled}set disabled(t){this._disabled=t;let i=this._getInput(y.END),n=this._getInput(y.START);i&&(i.disabled=this._disabled),n&&(n.disabled=this._disabled)}_disabled=!1;get discrete(){return this._discrete}set discrete(t){this._discrete=t,this._updateValueIndicatorUIs()}_discrete=!1;get showTickMarks(){return this._showTickMarks}set showTickMarks(t){this._showTickMarks=t,this._hasViewInitialized&&(this._updateTickMarkUI(),this._updateTickMarkTrackUI())}_showTickMarks=!1;get min(){return this._min}set min(t){let i=t==null||isNaN(t)?this._min:t;this._min!==i&&this._updateMin(i)}_min=0;color;disableRipple=!1;_updateMin(t){let i=this._min;this._min=t,this._isRange?this._updateMinRange({old:i,new:t}):this._updateMinNonRange(t),this._onMinMaxOrStepChange()}_updateMinRange(t){let i=this._getInput(y.END),n=this._getInput(y.START),a=i.value,c=n.value;n.min=t.new,i.min=Math.max(t.new,n.value),n.max=Math.min(i.max,i.value),n._updateWidthInactive(),i._updateWidthInactive(),t.new<t.old?this._onTranslateXChangeBySideEffect(i,n):this._onTranslateXChangeBySideEffect(n,i),a!==i.value&&this._onValueChange(i),c!==n.value&&this._onValueChange(n)}_updateMinNonRange(t){let i=this._getInput(y.END);if(i){let n=i.value;i.min=t,i._updateThumbUIByValue(),this._updateTrackUI(i),n!==i.value&&this._onValueChange(i)}}get max(){return this._max}set max(t){let i=t==null||isNaN(t)?this._max:t;this._max!==i&&this._updateMax(i)}_max=100;_updateMax(t){let i=this._max;this._max=t,this._isRange?this._updateMaxRange({old:i,new:t}):this._updateMaxNonRange(t),this._onMinMaxOrStepChange()}_updateMaxRange(t){let i=this._getInput(y.END),n=this._getInput(y.START),a=i.value,c=n.value;i.max=t.new,n.max=Math.min(t.new,i.value),i.min=n.value,i._updateWidthInactive(),n._updateWidthInactive(),t.new>t.old?this._onTranslateXChangeBySideEffect(n,i):this._onTranslateXChangeBySideEffect(i,n),a!==i.value&&this._onValueChange(i),c!==n.value&&this._onValueChange(n)}_updateMaxNonRange(t){let i=this._getInput(y.END);if(i){let n=i.value;i.max=t,i._updateThumbUIByValue(),this._updateTrackUI(i),n!==i.value&&this._onValueChange(i)}}get step(){return this._step}set step(t){let i=isNaN(t)?this._step:t;this._step!==i&&this._updateStep(i)}_step=1;_updateStep(t){this._step=t,this._isRange?this._updateStepRange():this._updateStepNonRange(),this._onMinMaxOrStepChange()}_updateStepRange(){let t=this._getInput(y.END),i=this._getInput(y.START),n=t.value,a=i.value,c=i.value;t.min=this._min,i.max=this._max,t.step=this._step,i.step=this._step,this._platform.SAFARI&&(t.value=t.value,i.value=i.value),t.min=Math.max(this._min,i.value),i.max=Math.min(this._max,t.value),i._updateWidthInactive(),t._updateWidthInactive(),t.value<c?this._onTranslateXChangeBySideEffect(i,t):this._onTranslateXChangeBySideEffect(t,i),n!==t.value&&this._onValueChange(t),a!==i.value&&this._onValueChange(i)}_updateStepNonRange(){let t=this._getInput(y.END);if(t){let i=t.value;t.step=this._step,this._platform.SAFARI&&(t.value=t.value),t._updateThumbUIByValue(),i!==t.value&&this._onValueChange(t)}}displayWith=t=>`${t}`;_tickMarks;_noopAnimations=un();_resizeObserver=null;_cachedWidth;_cachedLeft;_rippleRadius=24;startValueIndicatorText=``;endValueIndicatorText=``;_endThumbTransform;_startThumbTransform;_isRange=!1;_isRtl=M(()=>this._dir?.valueSignal()===`rtl`);_hasViewInitialized=!1;_tickMarkTrackWidth=0;_hasAnimation=!1;_resizeTimer=null;_platform=m(dn);constructor(){m(Cn$1).load(Do);let t=this._isRtl();Sm(()=>{let i=this._isRtl();i!==t&&(t=i,this._isRange?this._onDirChangeRange():this._onDirChangeNonRange(),this._updateTickMarkUI())})}_knobRadius=8;_inputPadding;ngAfterViewInit(){this._platform.isBrowser&&this._updateDimensions();let t=this._getInput(y.END),i=this._getInput(y.START);this._isRange=!!t&&!!i,this._cdr.detectChanges();let n=this._getThumb(y.END);this._rippleRadius=n._ripple.radius,this._inputPadding=this._rippleRadius-this._knobRadius,this._isRange?this._initUIRange(t,i):this._initUINonRange(t),this._updateTrackUI(t),this._updateTickMarkUI(),this._updateTickMarkTrackUI(),this._observeHostResize(),this._cdr.detectChanges()}_initUINonRange(t){t.initProps(),t.initUI(),this._updateValueIndicatorUI(t),this._hasViewInitialized=!0,t._updateThumbUIByValue()}_initUIRange(t,i){t.initProps(),t.initUI(),i.initProps(),i.initUI(),t._updateMinMax(),i._updateMinMax(),t._updateStaticStyles(),i._updateStaticStyles(),this._updateValueIndicatorUIs(),this._hasViewInitialized=!0,t._updateThumbUIByValue(),i._updateThumbUIByValue()}ngOnDestroy(){this._resizeObserver?.disconnect(),this._resizeObserver=null}_onDirChangeRange(){let t=this._getInput(y.END),i=this._getInput(y.START);t._setIsLeftThumb(),i._setIsLeftThumb(),t.translateX=t._calcTranslateXByValue(),i.translateX=i._calcTranslateXByValue(),t._updateStaticStyles(),i._updateStaticStyles(),t._updateWidthInactive(),i._updateWidthInactive(),t._updateThumbUIByValue(),i._updateThumbUIByValue()}_onDirChangeNonRange(){this._getInput(y.END)._updateThumbUIByValue()}_observeHostResize(){typeof ResizeObserver>`u`||!ResizeObserver||this._ngZone.runOutsideAngular(()=>{this._resizeObserver=new ResizeObserver(()=>{this._isActive()||(this._resizeTimer&&clearTimeout(this._resizeTimer),this._onResize())}),this._resizeObserver.observe(this._elementRef.nativeElement)})}_isActive(){return this._getThumb(y.START)._isActive||this._getThumb(y.END)._isActive}_getValue(t=y.END){let i=this._getInput(t);return i?i.value:this.min}_skipUpdate(){return!!(this._getInput(y.START)?._skipUIUpdate||this._getInput(y.END)?._skipUIUpdate)}_updateDimensions(){this._cachedWidth=this._elementRef.nativeElement.offsetWidth,this._cachedLeft=this._elementRef.nativeElement.getBoundingClientRect().left}_setTrackActiveStyles(t){let i=this._trackActive.nativeElement.style;i.left=t.left,i.right=t.right,i.transformOrigin=t.transformOrigin,i.transform=t.transform}_calcTickMarkTransform(t){let i=t*(this._tickMarkTrackWidth/(this._tickMarks.length-1));return`translateX(${this._isRtl()?this._cachedWidth-6-i:i}px)`}_onTranslateXChange(t){this._hasViewInitialized&&(this._updateThumbUI(t),this._updateTrackUI(t),this._updateOverlappingThumbUI(t))}_onTranslateXChangeBySideEffect(t,i){this._hasViewInitialized&&(t._updateThumbUIByValue(),i._updateThumbUIByValue())}_onValueChange(t){this._hasViewInitialized&&(this._updateValueIndicatorUI(t),this._updateTickMarkUI(),this._cdr.detectChanges())}_onMinMaxOrStepChange(){this._hasViewInitialized&&(this._updateTickMarkUI(),this._updateTickMarkTrackUI(),this._cdr.markForCheck())}_onResize(){if(this._hasViewInitialized){if(this._updateDimensions(),this._isRange){let t=this._getInput(y.END),i=this._getInput(y.START);t._updateThumbUIByValue(),i._updateThumbUIByValue(),t._updateStaticStyles(),i._updateStaticStyles(),t._updateMinMax(),i._updateMinMax(),t._updateWidthInactive(),i._updateWidthInactive()}else{let t=this._getInput(y.END);t&&t._updateThumbUIByValue()}this._updateTickMarkUI(),this._updateTickMarkTrackUI(),this._cdr.detectChanges()}}_thumbsOverlap=!1;_areThumbsOverlapping(){let t=this._getInput(y.START),i=this._getInput(y.END);return!t||!i?!1:i.translateX-t.translateX<20}_updateOverlappingThumbClassNames(t){let i=t.getSibling(),n=this._getThumb(t.thumbPosition);this._getThumb(i.thumbPosition)._hostElement.classList.remove(`mdc-slider__thumb--top`),n._hostElement.classList.toggle(`mdc-slider__thumb--top`,this._thumbsOverlap)}_updateOverlappingThumbUI(t){!this._isRange||this._skipUpdate()||this._thumbsOverlap!==this._areThumbsOverlapping()&&(this._thumbsOverlap=!this._thumbsOverlap,this._updateOverlappingThumbClassNames(t))}_updateThumbUI(t){if(this._skipUpdate())return;let i=this._getThumb(t.thumbPosition===y.END?y.END:y.START);i._hostElement.style.transform=`translateX(${t.translateX}px)`}_updateValueIndicatorUI(t){if(this._skipUpdate())return;let i=this.displayWith(t.value);if(this._hasViewInitialized?t._valuetext.set(i):t._hostElement.setAttribute(`aria-valuetext`,i),this.discrete){t.thumbPosition===y.START?this.startValueIndicatorText=i:this.endValueIndicatorText=i;let n=this._getThumb(t.thumbPosition);i.length<3?n._hostElement.classList.add(`mdc-slider__thumb--short-value`):n._hostElement.classList.remove(`mdc-slider__thumb--short-value`)}}_updateValueIndicatorUIs(){let t=this._getInput(y.END),i=this._getInput(y.START);t&&this._updateValueIndicatorUI(t),i&&this._updateValueIndicatorUI(i)}_updateTickMarkTrackUI(){if(!this.showTickMarks||this._skipUpdate())return;let t=this._step&&this._step>0?this._step:1,n=(Math.floor(this.max/t)*t-this.min)/(this.max-this.min);this._tickMarkTrackWidth=(this._cachedWidth-6)*n}_updateTrackUI(t){this._skipUpdate()||(this._isRange?this._updateTrackUIRange(t):this._updateTrackUINonRange(t))}_updateTrackUIRange(t){let i=t.getSibling();if(!i||!this._cachedWidth)return;let n=Math.abs(i.translateX-t.translateX)/this._cachedWidth;t._isLeftThumb&&this._cachedWidth?this._setTrackActiveStyles({left:`auto`,right:`${this._cachedWidth-i.translateX}px`,transformOrigin:`right`,transform:`scaleX(${n})`}):this._setTrackActiveStyles({left:`${i.translateX}px`,right:`auto`,transformOrigin:`left`,transform:`scaleX(${n})`})}_updateTrackUINonRange(t){this._isRtl()?this._setTrackActiveStyles({left:`auto`,right:`0px`,transformOrigin:`right`,transform:`scaleX(${1-t.fillPercentage})`}):this._setTrackActiveStyles({left:`0px`,right:`auto`,transformOrigin:`left`,transform:`scaleX(${t.fillPercentage})`})}_updateTickMarkUI(){if(!this.showTickMarks||this.step===void 0||this.min===void 0||this.max===void 0)return;let t=this.step>0?this.step:1;this._isRange?this._updateTickMarkUIRange(t):this._updateTickMarkUINonRange(t)}_updateTickMarkUINonRange(t){let i=this._getValue(),n=Math.max(Math.round((i-this.min)/t),0)+1,a=Math.max(Math.round((this.max-i)/t),0)-1;this._isRtl()?n++:a++,this._tickMarks=Array(n).fill(kt.ACTIVE).concat(Array(a).fill(kt.INACTIVE))}_updateTickMarkUIRange(t){let i=this._getValue(),n=this._getValue(y.START),a=Math.max(Math.round((n-this.min)/t),0),c=Math.max(Math.round((i-n)/t)+1,0),d=Math.max(Math.round((this.max-i)/t),0);this._tickMarks=Array(a).fill(kt.INACTIVE).concat(Array(c).fill(kt.ACTIVE),Array(d).fill(kt.INACTIVE))}_getInput(t){if(t===y.END&&this._input)return this._input;if(this._inputs?.length)return t===y.START?this._inputs.first:this._inputs.last}_getThumb(t){return t===y.END?this._thumbs?.last:this._thumbs?.first}_setTransition(t){this._hasAnimation=!this._platform.IOS&&t&&!this._noopAnimations,this._elementRef.nativeElement.classList.toggle(`mat-mdc-slider-with-animation`,this._hasAnimation)}_isCursorOnSliderThumb(t,i){let n=i.width/2,a=i.x+n,c=i.y+n,d=t.clientX-a,p=t.clientY-c;return Math.pow(d,2)+Math.pow(p,2)<Math.pow(n,2)}static ɵfac=function(i){return new(i||e)};static ɵcmp=(function(){let t=[`trackActive`],i=[`*`];function n(p,S){if(p&1&&Ee(0,`div`),p&2){let w=S.$implicit,F=S.$index,pt=E(3);wn$1(w===0?`mdc-slider__tick-mark--active`:`mdc-slider__tick-mark--inactive`),Ni$1(`transform`,pt._calcTickMarkTransform(F))}}function a(p,S){if(p&1&&on$1(0,n,1,4,`div`,8,bl),p&2){let w=E(2);rn$1(w._tickMarks)}}function c(p,S){if(p&1&&(y$1(0,`div`,6,1),W(2,a,2,0),w$1()),p&2){let w=E();v(2),K(w._cachedWidth?2:-1)}}function d(p,S){if(p&1&&Ee(0,`mat-slider-visual-thumb`,7),p&2){let w=E();U(`discrete`,w.discrete)(`thumbPosition`,1)(`valueIndicatorText`,w.startValueIndicatorText)}}return Z({type:e,selectors:[[`mat-slider`]],contentQueries:function(S,w,F){if(S&1&&Mi$1(F,We,5)(F,hn,4),S&2){let pt;He(pt=Ue())&&(w._input=pt.first),He(pt=Ue())&&(w._inputs=pt)}},viewQuery:function(S,w){if(S&1&&Jt(t,5)($e,5),S&2){let F;He(F=Ue())&&(w._trackActive=F.first),He(F=Ue())&&(w._thumbs=F)}},hostAttrs:[1,`mat-mdc-slider`,`mdc-slider`],hostVars:12,hostBindings:function(S,w){S&2&&(wn$1(`mat-`+(w.color||`primary`)),ue(`mdc-slider--range`,w._isRange)(`mdc-slider--disabled`,w.disabled)(`mdc-slider--discrete`,w.discrete)(`mdc-slider--tick-marks`,w.showTickMarks)(`_mat-animation-noopable`,w._noopAnimations))},inputs:{disabled:[2,`disabled`,`disabled`,be],discrete:[2,`discrete`,`discrete`,be],showTickMarks:[2,`showTickMarks`,`showTickMarks`,be],min:[2,`min`,`min`,Ki],color:`color`,disableRipple:[2,`disableRipple`,`disableRipple`,be],max:[2,`max`,`max`,Ki],step:[2,`step`,`step`,Ki],displayWith:`displayWith`},exportAs:[`matSlider`],features:[_t([{provide:yi,useExisting:e}])],ngContentSelectors:i,decls:9,vars:5,consts:[[`trackActive`,``],[`tickMarkContainer`,``],[1,`mdc-slider__track`],[1,`mdc-slider__track--inactive`],[1,`mdc-slider__track--active`],[1,`mdc-slider__track--active_fill`],[1,`mdc-slider__tick-marks`],[3,`discrete`,`thumbPosition`,`valueIndicatorText`],[3,`class`,`transform`]],template:function(S,w){S&1&&(kt$1(),je(0),y$1(1,`div`,2),Ee(2,`div`,3),y$1(3,`div`,4),Ee(4,`div`,5,0),w$1(),W(6,c,3,1,`div`,6),w$1(),W(7,d,1,3,`mat-slider-visual-thumb`,7),Ee(8,`mat-slider-visual-thumb`,7)),S&2&&(v(6),K(w.showTickMarks?6:-1),v(),K(w._isRange?7:-1),v(),U(`discrete`,w.discrete)(`thumbPosition`,2)(`valueIndicatorText`,w.endValueIndicatorText))},dependencies:[pn],styles:[`.mdc-slider__track {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 100%;
  pointer-events: none;
  height: var(--%NS%mat-slider-inactive-track-height, 4px);
}

.mdc-slider__track--active,
.mdc-slider__track--inactive {
  display: flex;
  height: 100%;
  position: absolute;
  width: 100%;
}

.mdc-slider__track--active {
  overflow: hidden;
  border-radius: var(--%NS%mat-slider-active-track-shape, var(--%NS%mat-sys-corner-full));
  height: var(--%NS%mat-slider-active-track-height, 4px);
  top: calc((var(--%NS%mat-slider-inactive-track-height, 4px) - var(--%NS%mat-slider-active-track-height, 4px)) / 2);
}

.mdc-slider__track--active_fill {
  border-top-style: solid;
  box-sizing: border-box;
  height: 100%;
  width: 100%;
  position: relative;
  transform-origin: left;
  transition: transform 80ms ease;
  border-color: var(--%NS%mat-slider-active-track-color, var(--%NS%mat-sys-primary));
  border-top-width: var(--%NS%mat-slider-active-track-height, 4px);
}
.mdc-slider--disabled .mdc-slider__track--active_fill {
  border-color: var(--%NS%mat-slider-disabled-active-track-color, var(--%NS%mat-sys-on-surface));
}
[dir=rtl] .mdc-slider__track--active_fill {
  -webkit-transform-origin: right;
  transform-origin: right;
}

.mdc-slider__track--inactive {
  left: 0;
  top: 0;
  opacity: 0.24;
  background-color: var(--%NS%mat-slider-inactive-track-color, var(--%NS%mat-sys-surface-variant));
  height: var(--%NS%mat-slider-inactive-track-height, 4px);
  border-radius: var(--%NS%mat-slider-inactive-track-shape, var(--%NS%mat-sys-corner-full));
}
.mdc-slider--disabled .mdc-slider__track--inactive {
  background-color: var(--%NS%mat-slider-disabled-inactive-track-color, var(--%NS%mat-sys-on-surface));
  opacity: 0.24;
}
.mdc-slider__track--%NS%inactive::before {
  position: absolute;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  border: 1px solid transparent;
  border-radius: inherit;
  content: "";
  pointer-events: none;
}
@media (forced-colors: active) {
  .mdc-slider__track--%NS%inactive::before {
    border-color: CanvasText;
  }
}

.mdc-slider__value-indicator-container {
  bottom: 44px;
  left: 50%;
  pointer-events: none;
  position: absolute;
  transform: var(--%NS%mat-slider-value-indicator-container-transform, translateX(-50%) rotate(-45deg));
}
.mdc-slider__thumb--with-indicator .mdc-slider__value-indicator-container {
  pointer-events: auto;
}

.mdc-slider__value-indicator {
  display: flex;
  align-items: center;
  transform: scale(0);
  transform-origin: var(--%NS%mat-slider-value-indicator-transform-origin, 0 28px);
  transition: transform 100ms cubic-bezier(0.4, 0, 1, 1);
  word-break: normal;
  background-color: var(--%NS%mat-slider-label-container-color, var(--%NS%mat-sys-primary));
  color: var(--%NS%mat-slider-label-label-text-color, var(--%NS%mat-sys-on-primary));
  width: var(--%NS%mat-slider-value-indicator-width, 28px);
  height: var(--%NS%mat-slider-value-indicator-height, 28px);
  padding: var(--%NS%mat-slider-value-indicator-padding, 0);
  opacity: var(--%NS%mat-slider-value-indicator-opacity, 1);
  border-radius: var(--%NS%mat-slider-value-indicator-border-radius, 50% 50% 50% 0);
}
.mdc-slider__thumb--with-indicator .mdc-slider__value-indicator {
  transition: transform 100ms cubic-bezier(0, 0, 0.2, 1);
  transform: scale(1);
}
.mdc-slider__value-indicator::before {
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 6px solid;
  bottom: -5px;
  content: "";
  height: 0;
  left: 50%;
  position: absolute;
  transform: translateX(-50%);
  width: 0;
  display: var(--%NS%mat-slider-value-indicator-caret-display, none);
  border-top-color: var(--%NS%mat-slider-label-container-color, var(--%NS%mat-sys-primary));
}
.mdc-slider__value-indicator::after {
  position: absolute;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  border: 1px solid transparent;
  border-radius: inherit;
  content: "";
  pointer-events: none;
}
@media (forced-colors: active) {
  .mdc-slider__value-indicator::after {
    border-color: CanvasText;
  }
}

.mdc-slider__value-indicator-text {
  text-align: center;
  width: var(--%NS%mat-slider-value-indicator-width, 28px);
  transform: var(--%NS%mat-slider-value-indicator-text-transform, rotate(45deg));
  font-family: var(--%NS%mat-slider-label-label-text-font, var(--%NS%mat-sys-label-medium-font));
  font-size: var(--%NS%mat-slider-label-label-text-size, var(--%NS%mat-sys-label-medium-size));
  font-weight: var(--%NS%mat-slider-label-label-text-weight, var(--%NS%mat-sys-label-medium-weight));
  line-height: var(--%NS%mat-slider-label-label-text-line-height, var(--%NS%mat-sys-label-medium-line-height));
  letter-spacing: var(--%NS%mat-slider-label-label-text-tracking, var(--%NS%mat-sys-label-medium-tracking));
}

.mdc-slider__thumb {
  -webkit-user-select: none;
  user-select: none;
  display: flex;
  left: -24px;
  outline: none;
  position: absolute;
  height: 48px;
  width: 48px;
  pointer-events: none;
}
.mdc-slider--discrete .mdc-slider__thumb {
  transition: transform 80ms ease;
}
.mdc-slider--disabled .mdc-slider__thumb {
  pointer-events: none;
}

.mdc-slider__thumb--top {
  z-index: 1;
}

.mdc-slider__thumb-knob {
  position: absolute;
  box-sizing: border-box;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  border-style: solid;
  width: var(--%NS%mat-slider-handle-width, 20px);
  height: var(--%NS%mat-slider-handle-height, 20px);
  border-width: calc(var(--%NS%mat-slider-handle-height, 20px) / 2) calc(var(--%NS%mat-slider-handle-width, 20px) / 2);
  box-shadow: var(--%NS%mat-slider-handle-elevation, var(--%NS%mat-sys-level1));
  background-color: var(--%NS%mat-slider-handle-color, var(--%NS%mat-sys-primary));
  border-color: var(--%NS%mat-slider-handle-color, var(--%NS%mat-sys-primary));
  border-radius: var(--%NS%mat-slider-handle-shape, var(--%NS%mat-sys-corner-full));
}
.mdc-slider__thumb:hover .mdc-slider__thumb-knob {
  background-color: var(--%NS%mat-slider-hover-handle-color, var(--%NS%mat-sys-primary));
  border-color: var(--%NS%mat-slider-hover-handle-color, var(--%NS%mat-sys-primary));
}
.mdc-slider__thumb--focused .mdc-slider__thumb-knob {
  background-color: var(--%NS%mat-slider-focus-handle-color, var(--%NS%mat-sys-primary));
  border-color: var(--%NS%mat-slider-focus-handle-color, var(--%NS%mat-sys-primary));
}
.mdc-slider--disabled .mdc-slider__thumb-knob {
  background-color: var(--%NS%mat-slider-disabled-handle-color, var(--%NS%mat-sys-on-surface));
  border-color: var(--%NS%mat-slider-disabled-handle-color, var(--%NS%mat-sys-on-surface));
}
.mdc-slider__thumb--top .mdc-slider__thumb-knob, .mdc-slider__thumb--top.mdc-slider__thumb:hover .mdc-slider__thumb-knob, .mdc-slider__thumb--top.mdc-slider__thumb--focused .mdc-slider__thumb-knob {
  border: solid 1px #fff;
  box-sizing: content-box;
  border-color: var(--%NS%mat-slider-with-overlap-handle-outline-color, var(--%NS%mat-sys-on-primary));
  border-width: var(--%NS%mat-slider-with-overlap-handle-outline-width, 1px);
}

.mdc-slider__tick-marks {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  height: 100%;
  justify-content: space-between;
  padding: 0 1px;
  position: absolute;
  width: 100%;
}

.mdc-slider__tick-mark--active,
.mdc-slider__tick-mark--inactive {
  width: var(--%NS%mat-slider-with-tick-marks-container-size, 2px);
  height: var(--%NS%mat-slider-with-tick-marks-container-size, 2px);
  border-radius: var(--%NS%mat-slider-with-tick-marks-container-shape, var(--%NS%mat-sys-corner-full));
}

.mdc-slider__tick-mark--inactive {
  opacity: var(--%NS%mat-slider-with-tick-marks-inactive-container-opacity, 0.38);
  background-color: var(--%NS%mat-slider-with-tick-marks-inactive-container-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-slider--disabled .mdc-slider__tick-mark--inactive {
  opacity: var(--%NS%mat-slider-with-tick-marks-inactive-container-opacity, 0.38);
  background-color: var(--%NS%mat-slider-with-tick-marks-disabled-container-color, var(--%NS%mat-sys-on-surface));
}

.mdc-slider__tick-mark--active {
  opacity: var(--%NS%mat-slider-with-tick-marks-active-container-opacity, 0.38);
  background-color: var(--%NS%mat-slider-with-tick-marks-active-container-color, var(--%NS%mat-sys-on-primary));
}

.mdc-slider__input {
  cursor: pointer;
  left: 2px;
  margin: 0;
  height: 44px;
  opacity: 0;
  position: absolute;
  top: 2px;
  width: 44px;
  box-sizing: content-box;
}
.mdc-slider__input.mat-mdc-slider-input-no-pointer-events {
  pointer-events: none;
}
.mdc-slider__input.mat-slider__right-input {
  left: auto;
  right: 0;
}

.mat-mdc-slider {
  display: inline-block;
  box-sizing: border-box;
  outline: none;
  vertical-align: middle;
  cursor: pointer;
  height: 48px;
  margin: 0 8px;
  position: relative;
  touch-action: pan-y;
  width: auto;
  min-width: 112px;
  -webkit-tap-highlight-color: transparent;
}
.mat-mdc-slider.mdc-slider--disabled {
  cursor: auto;
  opacity: 0.38;
}
.mat-mdc-slider.mdc-slider--disabled .mdc-slider__input {
  cursor: auto;
}
.mat-mdc-slider .mdc-slider__thumb,
.mat-mdc-slider .mdc-slider__track--active_fill {
  transition-duration: 0ms;
}
.mat-mdc-slider.mat-mdc-slider-with-animation .mdc-slider__thumb,
.mat-mdc-slider.mat-mdc-slider-with-animation .mdc-slider__track--active_fill {
  transition-duration: 80ms;
}
.mat-mdc-slider.mdc-slider--discrete .mdc-slider__thumb,
.mat-mdc-slider.mdc-slider--discrete .mdc-slider__track--active_fill {
  transition-duration: 0ms;
}
.mat-mdc-slider.mat-mdc-slider-with-animation .mdc-slider__thumb,
.mat-mdc-slider.mat-mdc-slider-with-animation .mdc-slider__track--active_fill {
  transition-duration: 80ms;
}
.mat-mdc-slider .mat-ripple .mat-ripple-element {
  background-color: var(--%NS%mat-slider-ripple-color, var(--%NS%mat-sys-primary));
}
.mat-mdc-slider .mat-ripple .mat-mdc-slider-hover-ripple {
  background-color: var(--%NS%mat-slider-hover-state-layer-color, color-mix(in srgb, var(--%NS%mat-sys-primary) 5%, transparent));
}
.mat-mdc-slider .mat-ripple .mat-mdc-slider-focus-ripple,
.mat-mdc-slider .mat-ripple .mat-mdc-slider-active-ripple {
  background-color: var(--%NS%mat-slider-focus-state-layer-color, color-mix(in srgb, var(--%NS%mat-sys-primary) 20%, transparent));
}
.mat-mdc-slider._mat-animation-noopable.mdc-slider--discrete .mdc-slider__thumb, .mat-mdc-slider._mat-animation-noopable.mdc-slider--discrete .mdc-slider__track--active_fill,
.mat-mdc-slider._mat-animation-noopable .mdc-slider__value-indicator {
  transition: none;
}
.mat-mdc-slider .mat-focus-indicator::before {
  border-radius: 50%;
}

.mdc-slider__thumb--focused .mat-focus-indicator::before {
  content: "";
}
`],encapsulation:2})})()}return e})();var _n={provide:Fo,useExisting:oi(()=>Ct),multi:!0};var Ct=(()=>{class e{_ngZone=m(ze);_elementRef=m(we);_cdr=m(ct);_slider=m(yi);_platform=m(dn);_listenerCleanups;get value(){return Ki(this._hostElement.value,0)}set value(t){t===null&&(t=this._getDefaultValue()),t=isNaN(t)?0:t;let i=t+``;if(!this._hasSetInitialValue){this._initialValue=i;return}this._isActive||this._setValue(i)}_setValue(t){this._hostElement.value=t,this._updateThumbUIByValue(),this._slider._onValueChange(this),this._cdr.detectChanges(),this._slider._cdr.markForCheck()}valueChange=new he;dragStart=new he;dragEnd=new he;get translateX(){return this._slider.min>=this._slider.max?(this._translateX=this._tickMarkOffset,this._translateX):(this._translateX===void 0&&(this._translateX=this._calcTranslateXByValue()),this._translateX)}set translateX(t){this._translateX=t}_translateX;thumbPosition=y.END;get min(){return Ki(this._hostElement.min,0)}set min(t){this._hostElement.min=t+``,this._cdr.detectChanges()}get max(){return Ki(this._hostElement.max,0)}set max(t){this._hostElement.max=t+``,this._cdr.detectChanges()}get step(){return Ki(this._hostElement.step,0)}set step(t){this._hostElement.step=t+``,this._cdr.detectChanges()}get disabled(){return be(this._hostElement.disabled)}set disabled(t){this._hostElement.disabled=t,this._cdr.detectChanges(),this._slider.disabled!==this.disabled&&(this._slider.disabled=this.disabled)}get percentage(){return this._slider.min>=this._slider.max?this._slider._isRtl()?1:0:(this.value-this._slider.min)/(this._slider.max-this._slider.min)}get fillPercentage(){return this._slider._cachedWidth?this._translateX===0?0:this.translateX/this._slider._cachedWidth:this._slider._isRtl()?1:0}_hostElement=this._elementRef.nativeElement;_valuetext=ae(``);_knobRadius=8;_tickMarkOffset=3;_isActive=!1;_isFocused=!1;_setIsFocused(t){this._isFocused=t}_hasSetInitialValue=!1;_initialValue;_formControl;_destroyed=new z;_skipUIUpdate=!1;_onChangeFn;_onTouchedFn=()=>{};_isControlInitialized=!1;constructor(){let t=m(Yt);this._ngZone.runOutsideAngular(()=>{this._listenerCleanups=[t.listen(this._hostElement,`pointerdown`,this._onPointerDown.bind(this)),t.listen(this._hostElement,`pointermove`,this._onPointerMove.bind(this)),t.listen(this._hostElement,`pointerup`,this._onPointerUp.bind(this))]})}ngOnDestroy(){this._listenerCleanups.forEach(t=>t()),this._destroyed.next(),this._destroyed.complete(),this.dragStart.complete(),this.dragEnd.complete()}initProps(){this._updateWidthInactive(),this.disabled!==this._slider.disabled&&(this._slider.disabled=!0),this.step=this._slider.step,this.min=this._slider.min,this.max=this._slider.max,this._initValue()}initUI(){this._updateThumbUIByValue()}_initValue(){this._hasSetInitialValue=!0,this._initialValue===void 0?this.value=this._getDefaultValue():(this._hostElement.value=this._initialValue,this._updateThumbUIByValue(),this._slider._onValueChange(this),this._cdr.detectChanges())}_getDefaultValue(){return this.min}_onBlur(){this._setIsFocused(!1),this._onTouchedFn()}_onFocus(){this._slider._setTransition(!1),this._slider._updateTrackUI(this),this._setIsFocused(!0)}_onChange(){this.valueChange.emit(this.value),this._isActive&&this._updateThumbUIByValue({withAnimation:!0})}_onInput(){this._onChangeFn?.(this.value),(this._slider.step||!this._isActive)&&this._updateThumbUIByValue({withAnimation:!this._isActive}),this._slider._onValueChange(this)}_onNgControlValueChange(){(!this._isActive||!this._isFocused)&&(this._slider._onValueChange(this),this._updateThumbUIByValue()),this._slider.disabled=this._formControl.disabled}_onPointerDown(t){if(!(this.disabled||t.button!==0)){if(this._platform.IOS){let i=this._slider._isCursorOnSliderThumb(t,this._slider._getThumb(this.thumbPosition)._hostElement.getBoundingClientRect());this._isActive=i,this._updateWidthActive(),this._slider._updateDimensions();return}this._isActive=!0,this._setIsFocused(!0),this._updateWidthActive(),this._slider._updateDimensions(),this._slider.step||this._updateThumbUIByPointerEvent(t,{withAnimation:!0}),this.disabled||(this._handleValueCorrection(t),this.dragStart.emit({source:this,parent:this._slider,value:this.value}))}}_handleValueCorrection(t){this._skipUIUpdate=!0,setTimeout(()=>{this._skipUIUpdate=!1,this._fixValue(t)},0)}_fixValue(t){let i=t.clientX-this._slider._cachedLeft,n=this._slider._cachedWidth,a=this._slider.step===0?1:this._slider.step,c=Math.floor((this._slider.max-this._slider.min)/a),d=this._slider._isRtl()?1-i/n:i/n,S=Math.round(d*c)/c*(this._slider.max-this._slider.min)+this._slider.min,w=Math.round(S/a)*a;if(w===this.value){this._slider._onValueChange(this),this._slider.step>0?this._updateThumbUIByValue():this._updateThumbUIByPointerEvent(t,{withAnimation:this._slider._hasAnimation});return}this.value=w,this.valueChange.emit(this.value),this._onChangeFn?.(this.value),this._slider._onValueChange(this),this._slider.step>0?this._updateThumbUIByValue():this._updateThumbUIByPointerEvent(t,{withAnimation:this._slider._hasAnimation})}_onPointerMove(t){!this._slider.step&&this._isActive&&this._updateThumbUIByPointerEvent(t)}_onPointerUp(){this._isActive&&(this._isActive=!1,this._platform.SAFARI&&this._setIsFocused(!1),this.dragEnd.emit({source:this,parent:this._slider,value:this.value}),setTimeout(()=>this._updateWidthInactive(),this._platform.IOS?10:0))}_clamp(t){let i=this._tickMarkOffset,n=this._slider._cachedWidth-this._tickMarkOffset;return Math.max(Math.min(t,n),i)}_calcTranslateXByValue(){return this._slider._isRtl()?(1-this.percentage)*(this._slider._cachedWidth-this._tickMarkOffset*2)+this._tickMarkOffset:this.percentage*(this._slider._cachedWidth-this._tickMarkOffset*2)+this._tickMarkOffset}_calcTranslateXByPointerEvent(t){return t.clientX-this._slider._cachedLeft}_updateWidthActive(){}_updateWidthInactive(){this._hostElement.style.padding=`0 ${this._slider._inputPadding}px`,this._hostElement.style.width=`calc(100% + ${this._slider._inputPadding-this._tickMarkOffset*2}px)`,this._hostElement.style.left=`-${this._slider._rippleRadius-this._tickMarkOffset}px`}_updateThumbUIByValue(t){this.translateX=this._clamp(this._calcTranslateXByValue()),this._updateThumbUI(t)}_updateThumbUIByPointerEvent(t,i){this.translateX=this._clamp(this._calcTranslateXByPointerEvent(t)),this._updateThumbUI(i)}_updateThumbUI(t){this._slider._setTransition(!!t?.withAnimation),this._slider._onTranslateXChange(this)}writeValue(t){(this._isControlInitialized||t!==null)&&(this.value=t)}registerOnChange(t){this._onChangeFn=t,this._isControlInitialized=!0}registerOnTouched(t){this._onTouchedFn=t}setDisabledState(t){this.disabled=t}focus(){this._hostElement.focus()}blur(){this._hostElement.blur()}static ɵfac=function(i){return new(i||e)};static ɵdir=de({type:e,selectors:[[`input`,`matSliderThumb`,``]],hostAttrs:[`type`,`range`,1,`mdc-slider__input`],hostVars:1,hostBindings:function(i,n){i&1&&G(`change`,function(){return n._onChange()})(`input`,function(){return n._onInput()})(`blur`,function(){return n._onBlur()})(`focus`,function(){return n._onFocus()}),i&2&&te(`aria-valuetext`,n._valuetext())},inputs:{value:[2,`value`,`value`,Ki]},outputs:{valueChange:`valueChange`,dragStart:`dragStart`,dragEnd:`dragEnd`},exportAs:[`matSliderThumb`],features:[_t([_n,{provide:We,useExisting:e}])]})}return e})();var qe=(()=>{class e{static ɵfac=function(i){return new(i||e)};static ɵmod=Ae({type:e});static ɵinj=Ne({imports:[os,Pt]})}return e})();function bn(e,o){if(e&1&&(y$1(0,`div`,4),R(1),w$1()),e&2){let t=E();v(),Le(` 0% - `,t.viewValue(),`% `)}}var wi=0;var fn=0;var vn=100;var Ke=100;var xn=15;var yn=75;var wn=100;var Ci=(()=>{class e{tooltip=J(``);value=J();valueChange=Rt$1();menuTrigger=di$1(pS);slider=di$1(Ct);viewValue=ae(wi);isConfidenceSet=ae(!1);hideLowerLimitLabel=ae(!0);hideUpperLimitLabel=ae(!1);constructor(){St(()=>{let t=this.value();t!=null&&t!==void 0&&this._setViewValue(t)}),St(t=>{let i=this.menuTrigger();if(!i)return;let n=i.menuOpened.pipe(fy(wn)).subscribe(()=>{this.slider()?.focus(),this.toggleLimits(this.viewValue())});t(()=>n.unsubscribe())})}formatLabel(t){return t+`%`}toggleLimits(t){this.hideLowerLimitLabel.set(t<xn),this.hideUpperLimitLabel.set(t>yn)}sliderValueChanged(t){this.isConfidenceSet.set(!0),this.viewValue.set(Math.round(t)),this.valueChange.emit(t/Ke)}resetConfidence(){this.viewValue.set(wi),this.toggleLimits(wi),this.isConfidenceSet.set(!1),this.valueChange.emit(void 0),this.menuTrigger()?.closeMenu()}_setViewValue(t){let i=Math.min(vn,Math.max(fn,t*Ke));this.isConfidenceSet.set(!0),this.viewValue.set(Math.round(i))}static ɵfac=function(i){return new(i||e)};static ɵcmp=Z({type:e,selectors:[[`ui-threshold-picker`]],viewQuery:function(i,n){i&1&&Gi(n.menuTrigger,pS,5)(n.slider,Ct,5),i&2&&Wi(2)},inputs:{tooltip:[1,`tooltip`],value:[1,`value`]},outputs:{valueChange:`valueChange`},decls:22,vars:14,consts:[[`menuTrigger`,`matMenuTrigger`],[`menu`,`matMenu`],[`ngSliderThumb`,`matSliderThumb`],[1,`ui-threshold-picker-container`],[`automation-id`,`threshold-picker-value`,`data-testid`,`threshold-picker-value`,1,`ui-threshold-picker-value`],[`automation-id`,`threshold-picker-button`,`data-testid`,`threshold-picker-button`,`mat-icon-button`,``,`color`,`primary`,1,`filter-button`,3,`matMenuTriggerFor`,`matTooltip`],[`xPosition`,`before`],[1,`ui-threshold-picker-slider-container`,3,`click`,`keydown`],[1,`limits-container`],[1,`limits`,3,`ngClass`],[1,`slider-container`],[`thumbLabel`,``,`discrete`,``,3,`keydown.enter`,`displayWith`],[`matSliderThumb`,``,`data-testid`,`threshold-picker-input`,3,`input`,`change`,`value`],[`color`,`primary`,`mat-button`,``,`data-testid`,`reset-confidence`,1,`btn-small`,3,`click`,`disabled`]],template:function(i,n){if(i&1){let a=We$1();y$1(0,`div`,3),W(1,bn,2,1,`div`,4),y$1(2,`button`,5,0),P(4,`translate`),y$1(5,`mat-icon`),R(6,`filter_list`),w$1()(),y$1(7,`mat-menu`,6,1)(9,`div`,7),G(`click`,function(d){return d.stopPropagation()})(`keydown`,function(d){return d.stopPropagation()}),y$1(10,`div`,8)(11,`span`,9),R(12,`0%`),w$1(),y$1(13,`span`,9),R(14,`100%`),w$1()(),y$1(15,`div`,10)(16,`mat-slider`,11),G(`keydown.enter`,function(d){return fe(a),Ht(3).closeMenu(),ge(d.preventDefault())}),y$1(17,`input`,12,2),G(`input`,function(){fe(a);let d=Ht(18);return ge(n.toggleLimits(d.value))})(`change`,function(){fe(a);let d=Ht(18);return ge(n.sliderValueChanged(d.value))}),w$1()()(),y$1(19,`button`,13),G(`click`,function(){return n.resetConfidence()}),R(20),P(21,`translate`),w$1()()()()}if(i&2){let a=Ht(8);v(),K(n.isConfidenceSet()?1:-1),v(),U(`matMenuTriggerFor`,a)(`matTooltip`,n.tooltip()),te(`aria-label`,B(4,10,`A11Y_THRESHOLD_PICKER_FILTER_BUTTON`)),v(9),U(`ngClass`,n.hideLowerLimitLabel()?`transparent`:`opaque`),v(2),U(`ngClass`,n.hideUpperLimitLabel()?`transparent`:`opaque`),v(3),U(`displayWith`,n.formatLabel),v(),U(`value`,n.viewValue()),v(2),U(`disabled`,!n.isConfidenceSet()),v(),De(B(21,12,`THRESHOLD_PICKER_RESET_CONFIDENCE`))}},dependencies:[Ft,qe,Qe,Ct,hS,Wd,pS,kb,Ln$1,Ci$1,qn$1,Io,Si$1,On$1,mn$1,DT,lt],styles:[`.ui-threshold-picker-container[_ngcontent-%COMP%]{font-size:var(--%NS%apollo-font-s-size);display:flex}.ui-threshold-picker-container[_ngcontent-%COMP%]   .ui-threshold-picker-value[_ngcontent-%COMP%]{margin:auto}.ui-threshold-picker-container[_ngcontent-%COMP%]   .filter-button[_ngcontent-%COMP%]{margin-right:10px;margin-left:5px}.ui-threshold-picker-slider-container[_ngcontent-%COMP%]{padding:var(--%NS%apollo-pad-xxl) var(--%NS%apollo-pad-xxxl) 5px}.ui-threshold-picker-slider-container[_ngcontent-%COMP%]   .limits-container[_ngcontent-%COMP%]{display:flex;justify-content:space-between}.ui-threshold-picker-slider-container[_ngcontent-%COMP%]   .limits-container[_ngcontent-%COMP%]   .limits[_ngcontent-%COMP%]{font-family:var(--%NS%apollo-font-normal);font-size:var(--%NS%apollo-font-m-size);font-weight:400;transition:opacity .2s ease-in-out}.ui-threshold-picker-slider-container[_ngcontent-%COMP%]   .limits-container[_ngcontent-%COMP%]   .limits.opaque[_ngcontent-%COMP%]{opacity:1}.ui-threshold-picker-slider-container[_ngcontent-%COMP%]   .limits-container[_ngcontent-%COMP%]   .limits.transparent[_ngcontent-%COMP%]{opacity:0}`]})}return e})();var kn=new Q(`ListOption`);var Ti=(()=>{class e{_elementRef=m(we);static ɵfac=function(i){return new(i||e)};static ɵdir=de({type:e,selectors:[[``,`matListItemTitle`,``]],hostAttrs:[1,`mat-mdc-list-item-title`,`mdc-list-item__primary-text`]})}return e})();var Cn=(()=>{class e{_elementRef=m(we);static ɵfac=function(i){return new(i||e)};static ɵdir=de({type:e,selectors:[[``,`matListItemLine`,``]],hostAttrs:[1,`mat-mdc-list-item-line`,`mdc-list-item__secondary-text`]})}return e})();var Mi=(()=>{class e{static ɵfac=function(i){return new(i||e)};static ɵdir=de({type:e,selectors:[[``,`matListItemMeta`,``]],hostAttrs:[1,`mat-mdc-list-item-meta`,`mdc-list-item__end`]})}return e})();var Ye=(()=>{class e{_listOption=m(kn,{optional:!0});_isAlignedAtStart(){return!this._listOption||this._listOption?._getTogglePosition()===`after`}static ɵfac=function(i){return new(i||e)};static ɵdir=de({type:e,hostVars:4,hostBindings:function(i,n){i&2&&ue(`mdc-list-item__start`,n._isAlignedAtStart())(`mdc-list-item__end`,!n._isAlignedAtStart())}})}return e})();var Sn=(()=>{class e extends Ye{static ɵfac=(()=>{let t;return function(n){return(t||(t=Mt(e)))(n||e)}})();static ɵdir=de({type:e,selectors:[[``,`matListItemAvatar`,``]],hostAttrs:[1,`mat-mdc-list-item-avatar`],features:[Dt]})}return e})();var Ni=(()=>{class e extends Ye{static ɵfac=(()=>{let t;return function(n){return(t||(t=Mt(e)))(n||e)}})();static ɵdir=de({type:e,selectors:[[``,`matListItemIcon`,``]],hostAttrs:[1,`mat-mdc-list-item-icon`],features:[Dt]})}return e})();var Tn=new Q(`MAT_LIST_CONFIG`);var Si=(()=>{class e{_isNonInteractive=!0;get disableRipple(){return this._disableRipple}set disableRipple(t){this._disableRipple=ho(t)}_disableRipple=!1;get disabled(){return this._disabled()}set disabled(t){this._disabled.set(ho(t))}_disabled=ae(!1);_defaultOptions=m(Tn,{optional:!0});static ɵfac=function(i){return new(i||e)};static ɵdir=de({type:e,hostVars:1,hostBindings:function(i,n){i&2&&te(`aria-disabled`,n.disabled)},inputs:{disableRipple:`disableRipple`,disabled:`disabled`}})}return e})();var Mn=(()=>{class e{_elementRef=m(we);_ngZone=m(ze);_listBase=m(Si,{optional:!0});_platform=m(dn);_hostElement;_isButtonElement;_noopAnimations=un();_avatars;_icons;set lines(t){this._explicitLines=xo(t,null),this._updateItemLines(!1)}_explicitLines=null;get disableRipple(){return this.disabled||this._disableRipple||this._noopAnimations||!!this._listBase?.disableRipple}set disableRipple(t){this._disableRipple=ho(t)}_disableRipple=!1;get disabled(){return this._disabled()||!!this._listBase?.disabled}set disabled(t){this._disabled.set(ho(t))}_disabled=ae(!1);_subscriptions=new Ot;_rippleRenderer=null;_hasUnscopedTextContent=!1;rippleConfig;get rippleDisabled(){return this.disableRipple||!!this.rippleConfig.disabled}constructor(){m(Cn$1).load(Do);let t=m(Bh,{optional:!0});this.rippleConfig=t||{},this._hostElement=this._elementRef.nativeElement,this._isButtonElement=this._hostElement.nodeName.toLowerCase()===`button`,this._listBase&&!this._listBase._isNonInteractive&&this._initInteractiveListItem(),this._isButtonElement&&!this._hostElement.hasAttribute(`type`)&&this._hostElement.setAttribute(`type`,`button`)}ngAfterViewInit(){this._monitorProjectedLinesAndTitle(),this._updateItemLines(!0)}ngOnDestroy(){this._subscriptions.unsubscribe(),this._rippleRenderer!==null&&this._rippleRenderer._removeTriggerEvents()}_hasIconOrAvatar(){return!!(this._avatars.length||this._icons.length)}_initInteractiveListItem(){this._hostElement.classList.add(`mat-mdc-list-item-interactive`),this._rippleRenderer=new Vh(this,this._ngZone,this._hostElement,this._platform,m(Pe)),this._rippleRenderer.setupTriggerEvents(this._hostElement)}_monitorProjectedLinesAndTitle(){this._ngZone.runOutsideAngular(()=>{this._subscriptions.add(ut(this._lines.changes,this._titles.changes).subscribe(()=>this._updateItemLines(!1)))})}_updateItemLines(t){if(!this._lines||!this._titles||!this._unscopedContent)return;t&&this._checkDomForUnscopedTextContent();let i=this._explicitLines??this._inferLinesFromContent(),n=this._unscopedContent.nativeElement;if(this._hostElement.classList.toggle(`mat-mdc-list-item-single-line`,i<=1),this._hostElement.classList.toggle(`mdc-list-item--with-one-line`,i<=1),this._hostElement.classList.toggle(`mdc-list-item--with-two-lines`,i===2),this._hostElement.classList.toggle(`mdc-list-item--with-three-lines`,i===3),this._hasUnscopedTextContent){let a=this._titles.length===0&&i===1;n.classList.toggle(`mdc-list-item__primary-text`,a),n.classList.toggle(`mdc-list-item__secondary-text`,!a)}else n.classList.remove(`mdc-list-item__primary-text`),n.classList.remove(`mdc-list-item__secondary-text`)}_inferLinesFromContent(){let t=this._titles.length+this._lines.length;return this._hasUnscopedTextContent&&(t+=1),t}_checkDomForUnscopedTextContent(){this._hasUnscopedTextContent=Array.from(this._unscopedContent.nativeElement.childNodes).filter(t=>t.nodeType!==t.COMMENT_NODE).some(t=>!!(t.textContent&&t.textContent.trim()))}static ɵfac=function(i){return new(i||e)};static ɵdir=de({type:e,contentQueries:function(i,n,a){if(i&1&&Mi$1(a,Sn,4)(a,Ni,4),i&2){let c;He(c=Ue())&&(n._avatars=c),He(c=Ue())&&(n._icons=c)}},hostVars:4,hostBindings:function(i,n){i&2&&(te(`aria-disabled`,n.disabled)(`disabled`,n._isButtonElement&&n.disabled||null),ue(`mdc-list-item--disabled`,n.disabled))},inputs:{lines:`lines`,disableRipple:`disableRipple`,disabled:`disabled`}})}return e})();var Ze=(()=>{class e extends Si{static ɵfac=(()=>{let t;return function(n){return(t||(t=Mt(e)))(n||e)}})();static ɵcmp=(function(){return Z({type:e,selectors:[[`mat-list`]],hostAttrs:[1,`mat-mdc-list`,`mat-mdc-list-base`,`mdc-list`],exportAs:[`matList`],features:[_t([{provide:Si,useExisting:e}]),Dt],ngContentSelectors:[`*`],decls:1,vars:0,template:function(n,a){n&1&&(kt$1(),je(0))},styles:[`.mdc-list {
  margin: 0;
  padding: 8px 0;
  list-style-type: none;
}
.mdc-list:focus {
  outline: none;
}

.mdc-list-item {
  display: flex;
  position: relative;
  justify-content: flex-start;
  overflow: hidden;
  padding: 0;
  align-items: stretch;
  cursor: pointer;
  padding-left: 16px;
  padding-right: 16px;
  background-color: var(--%NS%mat-list-list-item-container-color, transparent);
  border-radius: var(--%NS%mat-list-list-item-container-shape, var(--%NS%mat-sys-corner-none));
}
.mdc-list-item.mdc-list-item--selected {
  background-color: var(--%NS%mat-list-list-item-selected-container-color);
}
.mdc-list-item:focus {
  outline: 0;
}
.mdc-list-item.mdc-list-item--disabled {
  cursor: auto;
}
.mdc-list-item.mdc-list-item--with-one-line {
  height: var(--%NS%mat-list-list-item-one-line-container-height, 48px);
}
.mdc-list-item.mdc-list-item--with-one-line .mdc-list-item__start {
  align-self: center;
  margin-top: 0;
}
.mdc-list-item.mdc-list-item--with-one-line .mdc-list-item__end {
  align-self: center;
  margin-top: 0;
}
.mdc-list-item.mdc-list-item--with-two-lines {
  height: var(--%NS%mat-list-list-item-two-line-container-height, 64px);
}
.mdc-list-item.mdc-list-item--with-two-lines .mdc-list-item__start {
  align-self: flex-start;
  margin-top: 16px;
}
.mdc-list-item.mdc-list-item--with-two-lines .mdc-list-item__end {
  align-self: center;
  margin-top: 0;
}
.mdc-list-item.mdc-list-item--with-three-lines {
  height: var(--%NS%mat-list-list-item-three-line-container-height, 88px);
}
.mdc-list-item.mdc-list-item--with-three-lines .mdc-list-item__start {
  align-self: flex-start;
  margin-top: 16px;
}
.mdc-list-item.mdc-list-item--with-three-lines .mdc-list-item__end {
  align-self: flex-start;
  margin-top: 16px;
}
.mdc-list-item.mdc-list-item--%NS%selected::before, .mdc-list-item.mdc-list-item--%NS%selected:focus::before, .mdc-list-item:not(.mdc-list-item--selected):focus::before {
  position: absolute;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  content: "";
  pointer-events: none;
}

a.mdc-list-item {
  color: inherit;
  text-decoration: none;
}

.mdc-list-item__start {
  fill: currentColor;
  flex-shrink: 0;
  pointer-events: none;
}
.mdc-list-item--with-leading-icon .mdc-list-item__start {
  color: var(--%NS%mat-list-list-item-leading-icon-color, var(--%NS%mat-sys-on-surface-variant));
  width: var(--%NS%mat-list-list-item-leading-icon-size, 24px);
  height: var(--%NS%mat-list-list-item-leading-icon-size, 24px);
  margin-left: 16px;
  margin-right: 32px;
}
[dir=rtl] .mdc-list-item--with-leading-icon .mdc-list-item__start {
  margin-left: 32px;
  margin-right: 16px;
}
.mdc-list-item--%NS%with-leading-icon:hover .mdc-list-item__start {
  color: var(--%NS%mat-list-list-item-hover-leading-icon-color);
}
.mdc-list-item--with-leading-avatar .mdc-list-item__start {
  width: var(--%NS%mat-list-list-item-leading-avatar-size, 40px);
  height: var(--%NS%mat-list-list-item-leading-avatar-size, 40px);
  margin-left: 16px;
  margin-right: 16px;
  border-radius: 50%;
}
.mdc-list-item--with-leading-avatar .mdc-list-item__start, [dir=rtl] .mdc-list-item--with-leading-avatar .mdc-list-item__start {
  margin-left: 16px;
  margin-right: 16px;
  border-radius: 50%;
}

.mdc-list-item__end {
  flex-shrink: 0;
  pointer-events: none;
}
.mdc-list-item--with-trailing-meta .mdc-list-item__end {
  font-family: var(--%NS%mat-list-list-item-trailing-supporting-text-font, var(--%NS%mat-sys-label-small-font));
  line-height: var(--%NS%mat-list-list-item-trailing-supporting-text-line-height, var(--%NS%mat-sys-label-small-line-height));
  font-size: var(--%NS%mat-list-list-item-trailing-supporting-text-size, var(--%NS%mat-sys-label-small-size));
  font-weight: var(--%NS%mat-list-list-item-trailing-supporting-text-weight, var(--%NS%mat-sys-label-small-weight));
  letter-spacing: var(--%NS%mat-list-list-item-trailing-supporting-text-tracking, var(--%NS%mat-sys-label-small-tracking));
}
.mdc-list-item--with-trailing-icon .mdc-list-item__end {
  color: var(--%NS%mat-list-list-item-trailing-icon-color, var(--%NS%mat-sys-on-surface-variant));
  width: var(--%NS%mat-list-list-item-trailing-icon-size, 24px);
  height: var(--%NS%mat-list-list-item-trailing-icon-size, 24px);
}
.mdc-list-item--%NS%with-trailing-icon:hover .mdc-list-item__end {
  color: var(--%NS%mat-list-list-item-hover-trailing-icon-color);
}
.mdc-list-item.mdc-list-item--with-trailing-meta .mdc-list-item__end {
  color: var(--%NS%mat-list-list-item-trailing-supporting-text-color, var(--%NS%mat-sys-on-surface-variant));
}
.mdc-list-item--selected.mdc-list-item--with-trailing-icon .mdc-list-item__end {
  color: var(--%NS%mat-list-list-item-selected-trailing-icon-color, var(--%NS%mat-sys-primary));
}

.mdc-list-item__content {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  align-self: center;
  flex: 1;
  pointer-events: none;
}
.mdc-list-item--with-two-lines .mdc-list-item__content, .mdc-list-item--with-three-lines .mdc-list-item__content {
  align-self: stretch;
}

.mdc-list-item__primary-text {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  color: var(--%NS%mat-list-list-item-label-text-color, var(--%NS%mat-sys-on-surface));
  font-family: var(--%NS%mat-list-list-item-label-text-font, var(--%NS%mat-sys-body-large-font));
  line-height: var(--%NS%mat-list-list-item-label-text-line-height, var(--%NS%mat-sys-body-large-line-height));
  font-size: var(--%NS%mat-list-list-item-label-text-size, var(--%NS%mat-sys-body-large-size));
  font-weight: var(--%NS%mat-list-list-item-label-text-weight, var(--%NS%mat-sys-body-large-weight));
  letter-spacing: var(--%NS%mat-list-list-item-label-text-tracking, var(--%NS%mat-sys-body-large-tracking));
}
.mdc-list-item:hover .mdc-list-item__primary-text {
  color: var(--%NS%mat-list-list-item-hover-label-text-color, var(--%NS%mat-sys-on-surface));
}
.mdc-list-item:focus .mdc-list-item__primary-text {
  color: var(--%NS%mat-list-list-item-focus-label-text-color, var(--%NS%mat-sys-on-surface));
}
.mdc-list-item--with-two-lines .mdc-list-item__primary-text, .mdc-list-item--with-three-lines .mdc-list-item__primary-text {
  display: block;
  margin-top: 0;
  line-height: normal;
  margin-bottom: -20px;
}
.mdc-list-item--with-two-lines .mdc-list-item__primary-text::before, .mdc-list-item--with-three-lines .mdc-list-item__primary-text::before {
  display: inline-block;
  width: 0;
  height: 28px;
  content: "";
  vertical-align: 0;
}
.mdc-list-item--with-two-lines .mdc-list-item__primary-text::after, .mdc-list-item--with-three-lines .mdc-list-item__primary-text::after {
  display: inline-block;
  width: 0;
  height: 20px;
  content: "";
  vertical-align: -20px;
}

.mdc-list-item__secondary-text {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  display: block;
  margin-top: 0;
  color: var(--%NS%mat-list-list-item-supporting-text-color, var(--%NS%mat-sys-on-surface-variant));
  font-family: var(--%NS%mat-list-list-item-supporting-text-font, var(--%NS%mat-sys-body-medium-font));
  line-height: var(--%NS%mat-list-list-item-supporting-text-line-height, var(--%NS%mat-sys-body-medium-line-height));
  font-size: var(--%NS%mat-list-list-item-supporting-text-size, var(--%NS%mat-sys-body-medium-size));
  font-weight: var(--%NS%mat-list-list-item-supporting-text-weight, var(--%NS%mat-sys-body-medium-weight));
  letter-spacing: var(--%NS%mat-list-list-item-supporting-text-tracking, var(--%NS%mat-sys-body-medium-tracking));
}
.mdc-list-item__secondary-text::before {
  display: inline-block;
  width: 0;
  height: 20px;
  content: "";
  vertical-align: 0;
}
.mdc-list-item--with-three-lines .mdc-list-item__secondary-text {
  white-space: normal;
  line-height: 20px;
}
.mdc-list-item--with-overline .mdc-list-item__secondary-text {
  white-space: nowrap;
  line-height: auto;
}

.mdc-list-item--with-leading-radio.mdc-list-item,
.mdc-list-item--with-leading-checkbox.mdc-list-item,
.mdc-list-item--with-leading-icon.mdc-list-item,
.mdc-list-item--with-leading-avatar.mdc-list-item {
  padding-left: 0;
  padding-right: 16px;
}
[dir=rtl] .mdc-list-item--with-leading-radio.mdc-list-item,
[dir=rtl] .mdc-list-item--with-leading-checkbox.mdc-list-item,
[dir=rtl] .mdc-list-item--with-leading-icon.mdc-list-item,
[dir=rtl] .mdc-list-item--with-leading-avatar.mdc-list-item {
  padding-left: 16px;
  padding-right: 0;
}
.mdc-list-item--with-leading-radio.mdc-list-item--with-two-lines .mdc-list-item__primary-text,
.mdc-list-item--with-leading-checkbox.mdc-list-item--with-two-lines .mdc-list-item__primary-text,
.mdc-list-item--with-leading-icon.mdc-list-item--with-two-lines .mdc-list-item__primary-text,
.mdc-list-item--with-leading-avatar.mdc-list-item--with-two-lines .mdc-list-item__primary-text {
  display: block;
  margin-top: 0;
  line-height: normal;
  margin-bottom: -20px;
}
.mdc-list-item--with-leading-radio.mdc-list-item--with-two-lines .mdc-list-item__primary-text::before,
.mdc-list-item--with-leading-checkbox.mdc-list-item--with-two-lines .mdc-list-item__primary-text::before,
.mdc-list-item--with-leading-icon.mdc-list-item--with-two-lines .mdc-list-item__primary-text::before,
.mdc-list-item--with-leading-avatar.mdc-list-item--with-two-lines .mdc-list-item__primary-text::before {
  display: inline-block;
  width: 0;
  height: 32px;
  content: "";
  vertical-align: 0;
}
.mdc-list-item--with-leading-radio.mdc-list-item--with-two-lines .mdc-list-item__primary-text::after,
.mdc-list-item--with-leading-checkbox.mdc-list-item--with-two-lines .mdc-list-item__primary-text::after,
.mdc-list-item--with-leading-icon.mdc-list-item--with-two-lines .mdc-list-item__primary-text::after,
.mdc-list-item--with-leading-avatar.mdc-list-item--with-two-lines .mdc-list-item__primary-text::after {
  display: inline-block;
  width: 0;
  height: 20px;
  content: "";
  vertical-align: -20px;
}
.mdc-list-item--with-leading-radio.mdc-list-item--with-two-lines.mdc-list-item--with-trailing-meta .mdc-list-item__end,
.mdc-list-item--with-leading-checkbox.mdc-list-item--with-two-lines.mdc-list-item--with-trailing-meta .mdc-list-item__end,
.mdc-list-item--with-leading-icon.mdc-list-item--with-two-lines.mdc-list-item--with-trailing-meta .mdc-list-item__end,
.mdc-list-item--with-leading-avatar.mdc-list-item--with-two-lines.mdc-list-item--with-trailing-meta .mdc-list-item__end {
  display: block;
  margin-top: 0;
  line-height: normal;
}
.mdc-list-item--with-leading-radio.mdc-list-item--with-two-lines.mdc-list-item--with-trailing-meta .mdc-list-item__end::before,
.mdc-list-item--with-leading-checkbox.mdc-list-item--with-two-lines.mdc-list-item--with-trailing-meta .mdc-list-item__end::before,
.mdc-list-item--with-leading-icon.mdc-list-item--with-two-lines.mdc-list-item--with-trailing-meta .mdc-list-item__end::before,
.mdc-list-item--with-leading-avatar.mdc-list-item--with-two-lines.mdc-list-item--with-trailing-meta .mdc-list-item__end::before {
  display: inline-block;
  width: 0;
  height: 32px;
  content: "";
  vertical-align: 0;
}

.mdc-list-item--with-trailing-icon.mdc-list-item, [dir=rtl] .mdc-list-item--with-trailing-icon.mdc-list-item {
  padding-left: 0;
  padding-right: 0;
}
.mdc-list-item--with-trailing-icon .mdc-list-item__end {
  margin-left: 16px;
  margin-right: 16px;
}

.mdc-list-item--with-trailing-meta.mdc-list-item {
  padding-left: 16px;
  padding-right: 0;
}
[dir=rtl] .mdc-list-item--with-trailing-meta.mdc-list-item {
  padding-left: 0;
  padding-right: 16px;
}
.mdc-list-item--with-trailing-meta .mdc-list-item__end {
  -webkit-user-select: none;
  user-select: none;
  margin-left: 28px;
  margin-right: 16px;
}
[dir=rtl] .mdc-list-item--with-trailing-meta .mdc-list-item__end {
  margin-left: 16px;
  margin-right: 28px;
}
.mdc-list-item--with-trailing-meta.mdc-list-item--with-three-lines .mdc-list-item__end, .mdc-list-item--with-trailing-meta.mdc-list-item--with-two-lines .mdc-list-item__end {
  display: block;
  line-height: normal;
  align-self: flex-start;
  margin-top: 0;
}
.mdc-list-item--with-trailing-meta.mdc-list-item--with-three-lines .mdc-list-item__end::before, .mdc-list-item--with-trailing-meta.mdc-list-item--with-two-lines .mdc-list-item__end::before {
  display: inline-block;
  width: 0;
  height: 28px;
  content: "";
  vertical-align: 0;
}

.mdc-list-item--with-leading-radio .mdc-list-item__start,
.mdc-list-item--with-leading-checkbox .mdc-list-item__start {
  margin-left: 8px;
  margin-right: 24px;
}
[dir=rtl] .mdc-list-item--with-leading-radio .mdc-list-item__start,
[dir=rtl] .mdc-list-item--with-leading-checkbox .mdc-list-item__start {
  margin-left: 24px;
  margin-right: 8px;
}
.mdc-list-item--with-leading-radio.mdc-list-item--with-two-lines .mdc-list-item__start,
.mdc-list-item--with-leading-checkbox.mdc-list-item--with-two-lines .mdc-list-item__start {
  align-self: flex-start;
  margin-top: 8px;
}

.mdc-list-item--with-trailing-radio.mdc-list-item,
.mdc-list-item--with-trailing-checkbox.mdc-list-item {
  padding-left: 16px;
  padding-right: 0;
}
[dir=rtl] .mdc-list-item--with-trailing-radio.mdc-list-item,
[dir=rtl] .mdc-list-item--with-trailing-checkbox.mdc-list-item {
  padding-left: 0;
  padding-right: 16px;
}
.mdc-list-item--with-trailing-radio.mdc-list-item--with-leading-icon, .mdc-list-item--with-trailing-radio.mdc-list-item--with-leading-avatar,
.mdc-list-item--with-trailing-checkbox.mdc-list-item--with-leading-icon,
.mdc-list-item--with-trailing-checkbox.mdc-list-item--with-leading-avatar {
  padding-left: 0;
}
[dir=rtl] .mdc-list-item--with-trailing-radio.mdc-list-item--with-leading-icon, [dir=rtl] .mdc-list-item--with-trailing-radio.mdc-list-item--with-leading-avatar,
[dir=rtl] .mdc-list-item--with-trailing-checkbox.mdc-list-item--with-leading-icon,
[dir=rtl] .mdc-list-item--with-trailing-checkbox.mdc-list-item--with-leading-avatar {
  padding-right: 0;
}
.mdc-list-item--with-trailing-radio .mdc-list-item__end,
.mdc-list-item--with-trailing-checkbox .mdc-list-item__end {
  margin-left: 24px;
  margin-right: 8px;
}
[dir=rtl] .mdc-list-item--with-trailing-radio .mdc-list-item__end,
[dir=rtl] .mdc-list-item--with-trailing-checkbox .mdc-list-item__end {
  margin-left: 8px;
  margin-right: 24px;
}
.mdc-list-item--with-trailing-radio.mdc-list-item--with-three-lines .mdc-list-item__end,
.mdc-list-item--with-trailing-checkbox.mdc-list-item--with-three-lines .mdc-list-item__end {
  align-self: flex-start;
  margin-top: 8px;
}

.mdc-list-group__subheader {
  margin: 0.75rem 16px;
}

.mdc-list-item--disabled .mdc-list-item__start,
.mdc-list-item--disabled .mdc-list-item__content,
.mdc-list-item--disabled .mdc-list-item__end {
  opacity: 1;
}
.mdc-list-item--disabled .mdc-list-item__primary-text,
.mdc-list-item--disabled .mdc-list-item__secondary-text {
  opacity: var(--%NS%mat-list-list-item-disabled-label-text-opacity, 0.3);
}
.mdc-list-item--disabled.mdc-list-item--with-leading-icon .mdc-list-item__start {
  color: var(--%NS%mat-list-list-item-disabled-leading-icon-color, var(--%NS%mat-sys-on-surface));
  opacity: var(--%NS%mat-list-list-item-disabled-leading-icon-opacity, 0.38);
}
.mdc-list-item--disabled.mdc-list-item--with-trailing-icon .mdc-list-item__end {
  color: var(--%NS%mat-list-list-item-disabled-trailing-icon-color, var(--%NS%mat-sys-on-surface));
  opacity: var(--%NS%mat-list-list-item-disabled-trailing-icon-opacity, 0.38);
}

.mat-mdc-list-item.mat-mdc-list-item-both-leading-and-trailing, [dir=rtl] .mat-mdc-list-item.mat-mdc-list-item-both-leading-and-trailing {
  padding-left: 0;
  padding-right: 0;
}

.mdc-list-item.mdc-list-item--disabled .mdc-list-item__primary-text {
  color: var(--%NS%mat-list-list-item-disabled-label-text-color, var(--%NS%mat-sys-on-surface));
}

.mdc-list-item:hover::before {
  background-color: var(--%NS%mat-list-list-item-hover-state-layer-color, var(--%NS%mat-sys-on-surface));
  opacity: var(--%NS%mat-list-list-item-hover-state-layer-opacity, var(--%NS%mat-sys-hover-state-layer-opacity));
}

.mdc-list-item.mdc-list-item--%NS%disabled::before {
  background-color: var(--%NS%mat-list-list-item-disabled-state-layer-color, var(--%NS%mat-sys-on-surface));
  opacity: var(--%NS%mat-list-list-item-disabled-state-layer-opacity, var(--%NS%mat-sys-focus-state-layer-opacity));
}

.mdc-list-item:focus::before {
  background-color: var(--%NS%mat-list-list-item-focus-state-layer-color, var(--%NS%mat-sys-on-surface));
  opacity: var(--%NS%mat-list-list-item-focus-state-layer-opacity, var(--%NS%mat-sys-focus-state-layer-opacity));
}

.mdc-list-item--disabled .mdc-radio,
.mdc-list-item--disabled .mdc-checkbox {
  opacity: var(--%NS%mat-list-list-item-disabled-label-text-opacity, 0.3);
}

.mdc-list-item--with-leading-avatar .mat-mdc-list-item-avatar {
  border-radius: var(--%NS%mat-list-list-item-leading-avatar-shape, var(--%NS%mat-sys-corner-full));
  background-color: var(--%NS%mat-list-list-item-leading-avatar-color, var(--%NS%mat-sys-primary-container));
}

.mat-mdc-list-item-icon {
  font-size: var(--%NS%mat-list-list-item-leading-icon-size, 24px);
}

@media (forced-colors: active) {
  a.mdc-list-item--%NS%activated::after {
    content: "";
    position: absolute;
    top: 50%;
    right: 16px;
    transform: translateY(-50%);
    width: 10px;
    height: 0;
    border-bottom: solid 10px;
    border-radius: 10px;
  }
  a.mdc-list-item--activated [dir=rtl]::after {
    right: auto;
    left: 16px;
  }
}

.mat-mdc-list-base {
  display: block;
}
.mat-mdc-list-base .mdc-list-item__start,
.mat-mdc-list-base .mdc-list-item__end,
.mat-mdc-list-base .mdc-list-item__content {
  pointer-events: auto;
}

.mat-mdc-list-item,
.mat-mdc-list-option {
  width: 100%;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}
.mat-mdc-list-item:not(.mat-mdc-list-item-interactive),
.mat-mdc-list-option:not(.mat-mdc-list-item-interactive) {
  cursor: default;
}
.mat-mdc-list-item .mat-divider-inset,
.mat-mdc-list-option .mat-divider-inset {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
}
.mat-mdc-list-item .mat-mdc-list-item-avatar ~ .mat-divider-inset,
.mat-mdc-list-option .mat-mdc-list-item-avatar ~ .mat-divider-inset {
  margin-left: 72px;
}
[dir=rtl] .mat-mdc-list-item .mat-mdc-list-item-avatar ~ .mat-divider-inset,
[dir=rtl] .mat-mdc-list-option .mat-mdc-list-item-avatar ~ .mat-divider-inset {
  margin-right: 72px;
}

.mat-mdc-list-item-interactive::before {
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  position: absolute;
  content: "";
  opacity: 0;
  pointer-events: none;
  border-radius: inherit;
}

.mat-mdc-list-item > .mat-focus-indicator {
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  position: absolute;
  pointer-events: none;
}
.mat-mdc-list-item:focus-visible > .mat-focus-indicator::before {
  content: "";
}

.mat-mdc-list-item.mdc-list-item--with-three-lines .mat-mdc-list-item-line.mdc-list-item__secondary-text {
  white-space: nowrap;
  line-height: normal;
}
.mat-mdc-list-item.mdc-list-item--with-three-lines .mat-mdc-list-item-unscoped-content.mdc-list-item__secondary-text {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

mat-action-list button {
  background: none;
  color: inherit;
  border: none;
  font: inherit;
  outline: inherit;
  -webkit-tap-highlight-color: transparent;
  text-align: start;
}
mat-action-list button::-moz-focus-inner {
  border: 0;
}

.mdc-list-item--with-leading-icon .mdc-list-item__start {
  margin-inline-start: var(--%NS%mat-list-list-item-leading-icon-start-space, 16px);
  margin-inline-end: var(--%NS%mat-list-list-item-leading-icon-end-space, 16px);
}

.mat-mdc-nav-list .mat-mdc-list-item {
  border-radius: var(--%NS%mat-list-active-indicator-shape, var(--%NS%mat-sys-corner-full));
  --%NS%mat-focus-indicator-border-radius: var(--%NS%mat-list-active-indicator-shape, var(--%NS%mat-sys-corner-full));
}
.mat-mdc-nav-list .mat-mdc-list-item.mdc-list-item--activated {
  background-color: var(--%NS%mat-list-active-indicator-color, var(--%NS%mat-sys-secondary-container));
}
`],encapsulation:2})})()}return e})();var Je=(()=>{class e extends Mn{_lines;_titles;_meta;_unscopedContent;_itemText;get activated(){return this._activated}set activated(t){this._activated=ho(t)}_activated=!1;_getAriaCurrent(){return this._hostElement.nodeName===`A`&&this._activated?`page`:null}_hasBothLeadingAndTrailing(){return this._meta.length!==0&&(this._avatars.length!==0||this._icons.length!==0)}static ɵfac=(()=>{let t;return function(n){return(t||(t=Mt(e)))(n||e)}})();static ɵcmp=(function(){let t=[`unscopedContent`],i=[`text`],n=[[[``,`matListItemAvatar`,``],[``,`matListItemIcon`,``]],[[``,`matListItemTitle`,``]],[[``,`matListItemLine`,``]],`*`,[[``,`matListItemMeta`,``]],[[`mat-divider`]]];return Z({type:e,selectors:[[`mat-list-item`],[`a`,`mat-list-item`,``],[`button`,`mat-list-item`,``]],contentQueries:function(d,p,S){if(d&1&&Mi$1(S,Cn,5)(S,Ti,5)(S,Mi,5),d&2){let w;He(w=Ue())&&(p._lines=w),He(w=Ue())&&(p._titles=w),He(w=Ue())&&(p._meta=w)}},viewQuery:function(d,p){if(d&1&&Jt(t,5)(i,5),d&2){let S;He(S=Ue())&&(p._unscopedContent=S.first),He(S=Ue())&&(p._itemText=S.first)}},hostAttrs:[1,`mat-mdc-list-item`,`mdc-list-item`],hostVars:13,hostBindings:function(d,p){d&2&&(te(`aria-current`,p._getAriaCurrent()),ue(`mdc-list-item--activated`,p.activated)(`mdc-list-item--with-leading-avatar`,p._avatars.length!==0)(`mdc-list-item--with-leading-icon`,p._icons.length!==0)(`mdc-list-item--with-trailing-meta`,p._meta.length!==0)(`mat-mdc-list-item-both-leading-and-trailing`,p._hasBothLeadingAndTrailing())(`_mat-animation-noopable`,p._noopAnimations))},inputs:{activated:`activated`},exportAs:[`matListItem`],features:[Dt],ngContentSelectors:[`[matListItemAvatar],[matListItemIcon]`,`[matListItemTitle]`,`[matListItemLine]`,`*`,`[matListItemMeta]`,`mat-divider`],decls:10,vars:0,consts:[[`unscopedContent`,``],[1,`mdc-list-item__content`],[1,`mat-mdc-list-item-unscoped-content`,3,`cdkObserveContent`],[1,`mat-focus-indicator`]],template:function(d,p){d&1&&(kt$1(n),je(0),y$1(1,`span`,1),je(2,1),je(3,2),y$1(4,`span`,2,0),G(`cdkObserveContent`,function(){return p._updateItemLines(!0)}),je(6,3),w$1()(),je(7,4),je(8,5),Ee(9,`div`,3))},dependencies:[Btt],encapsulation:2})})()}return e})();var tn=(()=>{class e{static ɵfac=function(i){return new(i||e)};static ɵmod=Ae({type:e});static ɵinj=Ne({imports:[IC,os,X4,Pt,Cv]})}return e})();var Ii=(()=>{class e{_extractionManagerService=m(hn$1);_extractionValidationService=m(Zc);_rulesManagerService=m(qc);_taxonomyManagerService=m(mi);_stateService=m(vD);_featureFlagsService=m(Hi);_ignoreConfidence=this._featureFlagsService.enabledAsSignal(`fe-vs-ignore-confidence`);effectiveConfidenceThreshold=M(()=>this._ignoreConfidence()?0:this._stateService.confidenceThreshold()??0);isGroupingActive=M(()=>this._taxonomyManagerService.hasBusinessRulesDefined()||this.effectiveConfidenceThreshold()>0);_topLevelFields=M(()=>{let t=this._extractionManagerService.selectedDocumentTypeId();return t?this._extractionManagerService.entities().filter(i=>i.parentId===t).filter(jn$1):[]});_splitFields=M(()=>{let t=this._topLevelFields(),i=this.effectiveConfidenceThreshold();if(!this.isGroupingActive())return{valid:t,invalid:[],groupById:{}};let n=this._stateService.useOcrConfidence(),a=this._rulesManagerService.perFieldRuleSetsDictionary(),c=this._rulesManagerService.perTableFieldRuleSetsCriticalityDictionary(),d=[],p=[],S={};for(let w of t){let F=this._isFieldInvalid(w,i,n,a,c)?`invalid`:`valid`;S[w.id]=F,(F===`invalid`?p:d).push(w)}return{valid:d,invalid:p,groupById:S}});validFields=M(()=>this._splitFields().valid);invalidFields=M(()=>this._splitFields().invalid);groupOf(t){return!t||!this.isGroupingActive()?null:this._splitFields().groupById[t]??null}_isFieldInvalid(t,i,n,a,c){if(i>0){let d=n?t.ocrConfidence:t.confidence;if(ve(d)&&d<i)return!0}return!!(!t.valueIds.length||a[t.fieldId]?.some(d=>!d.isValid)||c[t.fieldId])}static ɵfac=function(i){return new(i||e)};static ɵprov=T({token:e,factory:e.ɵfac,providedIn:`root`})}return e})();var Rt=(function(e){return e.Ocr=`ocr`,e.Extraction=`extraction`,e})(Rt||{});var en=(()=>{class e{_stateService=m(vD);value=M(()=>this._stateService.useOcrConfidence()?Rt.Ocr:Rt.Extraction);confidenceTypes=Rt;setConfidenceDisplay(t){this._stateService.useOcrConfidence.set(t===Rt.Ocr)}static ɵfac=function(i){return new(i||e)};static ɵcmp=Z({type:e,selectors:[[`ui-du-vs-classic-confidence-switch`]],decls:14,vars:20,consts:[[`id`,`confidence-switch-label`],[`aria-labelledby`,`confidence-switch-label`,3,`value`],[`data-testid`,`confidence-toggle-ocr`,`automation-id`,`confidence-toggle-ocr`,1,`left-button-toggle`,3,`click`,`aria-label`,`value`,`matTooltip`],[`data-testid`,`confidence-toggle-extraction`,`automation-id`,`confidence-toggle-extraction`,1,`right-button-toggle`,3,`click`,`aria-label`,`value`,`matTooltip`]],template:function(i,n){if(i&1&&(y$1(0,`label`,0),R(1),P(2,`translate`),w$1(),y$1(3,`mat-button-toggle-group`,1),Nn(4),P(5,`translate`),Nn(6),P(7,`translate`),y$1(8,`mat-button-toggle`,2),P(9,`translate`),G(`click`,function(){return n.setConfidenceDisplay(n.confidenceTypes.Ocr)}),R(10),w$1(),y$1(11,`mat-button-toggle`,3),P(12,`translate`),G(`click`,function(){return n.setConfidenceDisplay(n.confidenceTypes.Extraction)}),R(13),w$1()()),i&2){v(),De(B(2,10,`VS_EXTRACTION_RESULTS_CONFIDENCE`)),v(2),U(`value`,n.value());let a=B(5,12,`VS_EXTRACTION_RESULTS_OCR`),c=B(7,14,`VS_EXTRACTION_RESULTS_EXTRACTION`);v(5),ym(`aria-label`,a),U(`value`,n.confidenceTypes.Ocr)(`matTooltip`,B(9,16,`VS_EXTRACTION_RESULTS_OCR_CONFIDENCE_SELECTION_TOOLTIP`)),v(2),Le(``,a,` `),v(),ym(`aria-label`,c),U(`value`,n.confidenceTypes.Extraction)(`matTooltip`,B(12,18,`VS_EXTRACTION_RESULTS_EXTRACTION_CONFIDENCE_SELECTION_TOOLTIP`)),v(2),Le(``,c,` `)}},dependencies:[Ln$1,Io,Si$1,kb,bO,MD,lt],styles:[`[_nghost-%COMP%]{--%NS%mat-button-toggle-height: 25px;--%NS%mat-button-toggle-selected-state-background-color: var(--%NS%color-background-pressed);--%NS%mat-button-toggle-selected-state-text-color: var(--%NS%color-primary);--%NS%mat-button-toggle-shape: 5px;display:flex;gap:12px;font-size:12px;padding:10px 15px;align-items:center}`]})}return e})();function In(e,o){if(e&1&&R(0),e&2){E();let t=Ut(0);Le(` `,t.toLocaleLowerCase(),` `)}}var Ei=(()=>{class e{hotkey=J();tooltip=J();color=J();bgColor=J();defaultColor=cA.Colors.ColorWhite;defaultBgColor=cA.Colors.ColorPrimaryLight;static ɵfac=function(i){return new(i||e)};static ɵcmp=Z({type:e,selectors:[[`ui-hotkey-box`]],hostVars:2,hostBindings:function(i,n){i&2&&ue(`ui-hotkey-box`,!0)},inputs:{hotkey:[1,`hotkey`],tooltip:[1,`tooltip`],color:[1,`color`],bgColor:[1,`bgColor`]},decls:3,vars:10,consts:[[1,`box`,3,`matTooltip`,`matTooltipDisabled`]],template:function(i,n){if(i&1&&(Nn(0),y$1(1,`span`,0),W(2,In,1,1),w$1()),i&2){let c=!!Pn$1(n.hotkey());v(),Ni$1(`background`,n.bgColor()||n.defaultBgColor)(`color`,n.color()||n.defaultColor),ue(`help-cursor`,c&&n.tooltip()),U(`matTooltip`,n.tooltip()??``)(`matTooltipDisabled`,!c),v(),K(c?2:-1)}},dependencies:[Io,Si$1],styles:[`[_nghost-%COMP%]{display:inline-flex}[_nghost-%COMP%]   .box[_ngcontent-%COMP%]{display:inline-flex;align-items:center;justify-content:space-around;font-size:var(--%NS%apollo-font-m-size);height:24px;min-width:24px;box-sizing:border-box;padding:0 var(--%NS%apollo-pad-s)}[_nghost-%COMP%]   .box.help-cursor[_ngcontent-%COMP%]{cursor:help}`]})}return e})();function En(e,o){if(e&1&&(y$1(0,`div`,4),R(1),P(2,`translate`),w$1()),e&2){E(2);let t=Ut(1);ue(`italic`,!t),v(),Le(` `,t||B(2,3,`VS_EXTRACTION_RESULT_VALIDATOR_EMPTY_NOTES_STRING`),`
`)}}function On(e,o){if(e&1){let t=We$1();y$1(0,`mat-form-field`,3)(1,`ui-du-compact-base-textarea`,5),P(2,`translate`),G(`valueChange`,function(n){fe(t);let a=E(2);return ge(a.handleValueChange(n))}),w$1()()}if(e&2){E(2);let t=Ut(1);v(),U(`size`,`small`)(`value`,t)(`maxRows`,3)(`ariaLabel`,B(2,4,`VS_EXTRACTION_RESULT_VALIDATOR_NOTES_LABEL`))}}function Vn(e,o){if(e&1&&W(0,En,3,5,`div`,2)(1,On,3,6,`mat-form-field`,3),e&2){let t=E();K(t.isReadonly()?0:1)}}function Ln(e,o){if(e&1&&(y$1(0,`mat-radio-button`,7),R(1),w$1()),e&2){let t=o.$implicit;U(`value`,t),v(),De(t)}}function An(e,o){if(e&1){let t=We$1();y$1(0,`mat-radio-group`,6),P(1,`translate`),G(`change`,function(n){fe(t);let a=E();return ge(a.handleValueChange(n.value))}),on$1(2,Ln,2,2,`mat-radio-button`,7,xr),w$1()}if(e&2){let t=E(),i=Ut(0),n=Ut(1);U(`value`,n)(`disabled`,t.isReadonly()),te(`aria-label`,B(1,3,`TAXO_VALIDATOR_NOTES_TYPE_ARIA_LABEL`)),v(2),rn$1(i.options)}}var di=(()=>{class e extends QJt{static ɵfac=(()=>{let t;return function(n){return(t||(t=Mt(e)))(n||e)}})();static ɵcmp=Z({type:e,selectors:[[`ui-du-vs-classic-validator-notes`]],hostAttrs:[1,`ui-validator-notes`],features:[Dt],decls:7,vars:6,consts:[[1,`notes-label`],[3,`value`,`disabled`],[`data-testid`,`readonly-text-note`,1,`readonly-text-note`,3,`italic`],[1,`material-default`,`apollo-textfield-small`,`no-subscript`],[`data-testid`,`readonly-text-note`,1,`readonly-text-note`],[3,`valueChange`,`size`,`value`,`maxRows`,`ariaLabel`],[3,`change`,`value`,`disabled`],[3,`value`]],template:function(i,n){if(i&1&&(Nn(0)(1),y$1(2,`div`,0),R(3),P(4,`translate`),w$1(),W(5,Vn,2,1)(6,An,4,5,`mat-radio-group`,1)),i&2){let a,c=Pn$1(n.taxonomy());v(),Pn$1(n.notes()?.value??``),v(2),Le(` `,B(4,4,`VS_EXTRACTION_RESULT_VALIDATOR_NOTES_LABEL`),`
`),v(2),K((a=c.type)===n.ValidatorNotesType.Text?5:a===n.ValidatorNotesType.Options?6:-1)}},dependencies:[ix,Yv,vf,js,Kr,Ft,Ru,lt],styles:[`[_nghost-%COMP%]{display:flex;width:100%;justify-content:flex-start;align-items:center;gap:var(--%NS%apollo-pad-m)}[_nghost-%COMP%]   .notes-label[_ngcontent-%COMP%]{font-weight:var(--%NS%apollo-font-weight-semibold)}[_nghost-%COMP%]   .readonly-text-note.italic[_ngcontent-%COMP%]{font-style:italic}`]})}return e})();var an=(()=>{class e{_extractionManagerService=m(hn$1);value=J.required();anchor=J(void 0);isMainAnchor=J(!1);readonly=J(!1);onValueChange(t,i){if(!i)return;let n=this.value();if(!n.anchorData)return;let a=n.anchorData.anchors.map(p=>p.id===i?x(w({},p),{text:t}):p),c=n.anchorData.mainAnchor.id===i?x(w({},n.anchorData.mainAnchor),{text:t}):n.anchorData.mainAnchor,d=x(w({},n),{confirmationStatus:Oe.Confirmed,confidence:1,anchorData:x(w({},n.anchorData),{mainAnchor:c,anchors:a})});this._extractionManagerService.updateExtractedPrimaryValue(d)}static ɵfac=function(i){return new(i||e)};static ɵcmp=Z({type:e,selectors:[[`ui-du-vs-classic-anchor-input`]],hostAttrs:[1,`ui-anchor-input`],inputs:{value:[1,`value`],anchor:[1,`anchor`],isMainAnchor:[1,`isMainAnchor`],readonly:[1,`readonly`]},decls:4,vars:8,consts:[[3,`matTooltip`],[3,`valueChange`,`readonly`,`maxRows`,`value`]],template:function(i,n){i&1&&(y$1(0,`mat-icon`,0),P(1,`translate`),R(2,`anchor
`),w$1(),y$1(3,`ui-du-vs-classic-textbox`,1),G(`valueChange`,function(c){let d;return n.onValueChange(c,(d=n.anchor())==null?null:d.id)}),w$1()),i&2&&(ue(`is-target`,n.isMainAnchor()),U(`matTooltip`,n.isMainAnchor()?B(1,6,`VS_ANCHOR_INPUT_TARGET_ANCHOR_ICON_TOOLTIP`):``),v(3),U(`readonly`,n.readonly())(`maxRows`,3)(`value`,n.anchor()?.text??``))},dependencies:[On$1,mn$1,Io,Si$1,Ae$1,lt],styles:[`[_nghost-%COMP%]{display:flex;align-items:flex-start}[_nghost-%COMP%] > mat-icon[_ngcontent-%COMP%]{margin-top:10px;margin-right:5px;transform:rotate(-25deg);height:18px;width:18px;font-size:18px;color:var(--%NS%color-foreground-secondary)}[_nghost-%COMP%] > mat-icon.is-target[_ngcontent-%COMP%]{color:var(--%NS%color-primary)}`]})}return e})();var Rn=e=>({anchorsNumber:e});var Dn=(e,o)=>o.id;function Pn(e,o){e&1&&(y$1(0,`mat-error`),R(1),P(2,`translate`),w$1()),e&2&&(v(),Le(` `,B(2,1,`VS_ANCHOR_VALUE_IS_REQUIRED_ERROR_MSG`),` `))}function Fn(e,o){e&1&&(y$1(0,`mat-error`),R(1),P(2,`translate`),w$1()),e&2&&(v(),Le(` `,B(2,1,`VS_ANCHOR_TARGET_IS_REQUIRED_ERROR_MSG`),` `))}function zn(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-anchor-input`,7),e&2){let t=o.$implicit;E();let i=Ut(0);U(`anchor`,t)(`value`,i)(`isMainAnchor`,!1)}}var sn=(()=>{class e extends Pr{static ɵfac=(()=>{let t;return function(n){return(t||(t=Mt(e)))(n||e)}})();static ɵcmp=Z({type:e,selectors:[[`ui-du-vs-classic-anchor-value`]],features:[Dt],decls:16,vars:26,consts:[[3,`field`,`taxonomy`,`value`,`valueIndex`,`textDirection`],[`ngProjectAs`,`content`,5,[`content`]],[1,`anchor-content`],[1,`icon`],[3,`change`,`revert`,`remove`,`markReferenceAsMissing`,`textDirectionChange`,`reverseWords`,`stateChange`,`disableChange`,`disableRevert`,`displayMarkReferenceAsMissing`,`disableMarkReferenceAsMissing`,`displayRemove`,`displayTextDirection`,`displayReverseWords`,`shouldMarkAsMissingInsteadOfRemove`,`shouldAddInsteadOfChange`,`hotkeys`],[`ngProjectAs`,`after-content`,5,[`after-content`]],[1,`anchors`],[3,`anchor`,`value`,`isMainAnchor`]],template:function(i,n){if(i&1&&(Nn(0),y$1(1,`ui-du-vs-classic-value-shell`,0),wr(2,1),y$1(3,`div`,2),R(4),P(5,`translate`),y$1(6,`mat-icon`,3),R(7,`anchor`),w$1(),W(8,Pn,3,3,`mat-error`)(9,Fn,3,3,`mat-error`),w$1(),y$1(10,`ui-compact-actions-menu`,4),G(`change`,function(){return n.changeExtractedValue()})(`revert`,function(){return n.revertToPreviousValue()})(`remove`,function(){return n.removeExtractedValue()})(`markReferenceAsMissing`,function(){return n.markReferenceAsMissing()})(`textDirectionChange`,function(c){return n.onTextDirectionChange(c)})(`reverseWords`,function(){return n.reverseWords()})(`stateChange`,function(c){return n.menuOpen.set(c===`open`)}),w$1(),Dr(),wr(11,5),y$1(12,`div`,6),Ee(13,`ui-du-vs-classic-anchor-input`,7),on$1(14,zn,1,3,`ui-du-vs-classic-anchor-input`,7,Dn),w$1(),Dr(),w$1()),i&2){let a=n.field(),c=n.taxonomy(),d=Pn$1(n.value());v(),U(`field`,a)(`taxonomy`,c)(`value`,d)(`valueIndex`,n.valueIndex())(`textDirection`,n.textDirection()),v(3),Le(` `,Vi(5,21,`VS_ANCHOR_VALUE_NUMBER_OF_ANCHORS`,Un$1(24,Rn,(d.anchorData?.anchors?.length||0)+1)),` `);let p=n.validationError();v(4),K(p===n.ValidationCode.AnchorTextRequired?8:p===n.ValidationCode.AnchorTargetRequired?9:-1),v(2),U(`disableChange`,!n.pdfHasValidSelectionForValue())(`disableRevert`,!n.hasHistory())(`displayMarkReferenceAsMissing`,n.displayMarkReferenceAsMissing())(`disableMarkReferenceAsMissing`,!n.canMarkReferenceAsMissing())(`displayRemove`,c.type!==n.TaxonomyDefinitionType.DocumentType)(`displayTextDirection`,n.displayRTLFeatures())(`displayReverseWords`,n.displayRTLFeatures())(`shouldMarkAsMissingInsteadOfRemove`,a.valueIds.length===1)(`shouldAddInsteadOfChange`,a.valueIds.length===0)(`hotkeys`,n.hotkeys()),v(3),U(`anchor`,d.anchorData==null?null:d.anchorData.mainAnchor)(`value`,d)(`isMainAnchor`,!0),v(),rn$1(d.anchorData?.anchors)}},dependencies:[Ol,vv,On$1,mn$1,Tnn,ce,an,lt],styles:[`[_nghost-%COMP%]   .anchor-content[_ngcontent-%COMP%]{position:relative;margin-bottom:1.25em;padding-top:1.28125em;max-width:100%;max-height:160px;flex-grow:1;display:flex;align-items:center}[_nghost-%COMP%]   .anchor-content[_ngcontent-%COMP%]   .icon[_ngcontent-%COMP%]{transform:rotate(-25deg);margin-left:5px;height:18px;width:18px;font-size:18px}[_nghost-%COMP%]   .anchor-content[_ngcontent-%COMP%] > .mat-mdc-form-field-error[_ngcontent-%COMP%]{position:absolute;bottom:-15px;font-size:75%}[_nghost-%COMP%]   .anchors[_ngcontent-%COMP%]{margin:0 40px 0 36px;padding:0 0 0 16px;border-left:1px solid var(--%NS%color-border)}`]})}return e})();var Bn=(e,o)=>o.id;function Un(e,o){if(e&1&&Ee(0,`ui-confidence`,3),e&2){let t=E().$implicit,i=E();U(`tooltip`,i.confidenceTooltipKey())(`confidence`,(i.useOcrConfidence()?t.ocrConfidence:t.confidence)??void 0)(`unitInterval`,!0)}}function Hn(e,o){e&1&&(y$1(0,`mat-icon`,6),R(1,`check`),w$1())}function Xn(e,o){if(e&1){let t=We$1();y$1(0,`mat-icon`,8),P(1,`translate`),G(`click`,function(){fe(t);let n=E().$index,a=E();return ge(a.onCheckboxClick(n))}),R(2,`swap_vert`),w$1()}e&2&&U(`matTooltip`,B(1,1,`VS_VALUE_SWAP_SUGGESTION`)+` (Enter)`)}function jn(e,o){if(e&1){let t=We$1();y$1(0,`mat-list-item`,2),G(`click`,function(){let n=fe(t).$index,a=E();return ge(a.highlightSuggestion(n))}),W(1,Un,1,3,`ui-confidence`,3),y$1(2,`span`,4),R(3),w$1(),y$1(4,`div`,5),W(5,Hn,2,0,`mat-icon`,6)(6,Xn,3,3,`mat-icon`,7),w$1()()}if(e&2){let t=o.$implicit,i=o.$index,n=E();ue(`highlighted`,n.highlightedSuggestionIndex()===i),U(`id`,`suggestion-option-id-`+t.id),te(`data-testid`,`suggestion-item_`+i+`_`+t.id)(`aria-labelledby`,`suggestion-option-id-`+t.id)(`aria-selected`,n.selectedSuggestionIndex()===i),v(),K(n.showConfidence()?1:-1),v(2),De(t.value),v(2),K(n.selectedSuggestionIndex()===i?5:6)}}var ln=(()=>{class e extends Qi{_stateService=m(vD);closed=Rt$1();isOpen=ae(!0);useOcrConfidence=this._stateService.useOcrConfidence;confidenceTooltipKey=M(()=>this.useOcrConfidence()?`VS_VALUE_CONFIDENCE_OCR_TOOLTIP`:`VS_VALUE_CONFIDENCE_EXTRACTION_TOOLTIP`);onClose(t=!0){super.onClose(t&&this.isFieldSelected()),this.closed.emit()}highlightSuggestion(t){this.highlightedSuggestionIndex.set(Rd(t,0,this.suggestionModels().length-1))}ngOnDestroy(){this.onClose()}static ɵfac=(()=>{let t;return function(n){return(t||(t=Mt(e)))(n||e)}})();static ɵcmp=Z({type:e,selectors:[[`ui-du-vs-classic-suggestions`]],outputs:{closed:`closed`},features:[Dt],decls:4,vars:4,consts:[[`data-testid`,`suggestions-list`,`tabindex`,`0`,`role`,`listbox`,3,`keyup.arrowup`,`keyup.arrowleft`,`keyup.arrowdown`,`keyup.arrowright`,`keydown.enter`,`keydown.space`,`keydown.tab`,`keydown.shift.tab`],[`role`,`option`,`data-testid`,`suggestion-option`,3,`highlighted`,`id`],[`role`,`option`,`data-testid`,`suggestion-option`,3,`click`,`id`],[`matListItemIcon`,``,`confidenceUndefinedTooltip`,`VS_CONFIDENCE_NOT_REPORTED_TOOLTIP`,1,`suggestion-confidence`,3,`tooltip`,`confidence`,`unitInterval`],[`matListItemTitle`,``,1,`value`],[`matListItemMeta`,``],[`color`,`primary`,`automation-id`,`checkmark`,`data-testid`,`checkmark`],[`data-testid`,`replace`,`automation-id`,`replace`,1,`suggestion-replace`,3,`matTooltip`],[`data-testid`,`replace`,`automation-id`,`replace`,1,`suggestion-replace`,3,`click`,`matTooltip`]],template:function(i,n){if(i&1&&(y$1(0,`mat-list`,0),P(1,`translate`),G(`keyup.arrowup`,function(){return n.navigateThroughOptions(`up`)})(`keyup.arrowleft`,function(){return n.navigateThroughOptions(`up`)})(`keyup.arrowdown`,function(){return n.navigateThroughOptions(`down`)})(`keyup.arrowright`,function(){return n.navigateThroughOptions(`down`)})(`keydown.enter`,function(c){return n.replaceSuggestionViaKeyboard(c)})(`keydown.space`,function(c){return n.replaceSuggestionViaKeyboard(c)})(`keydown.tab`,function(){return n.onClose()})(`keydown.shift.tab`,function(){return n.onClose()}),on$1(2,jn,7,9,`mat-list-item`,1,Bn),w$1()),i&2){let a=n.suggestionModels();te(`aria-label`,B(1,2,`VS_COMPACT_FIELD_VALUE_SUGGESTIONS_TITLE`))(`aria-activedescendant`,n.highlightedSuggestion()?`suggestion-option-id-`+n.highlightedSuggestion()?.id:null),v(2),rn$1(a)}},dependencies:[On$1,mn$1,tn,Ze,Je,Ni,Ti,Mi,Io,Si$1,Ge,lt],styles:[`[_nghost-%COMP%]   mat-list-item[_ngcontent-%COMP%]{min-height:3em}[_nghost-%COMP%]   mat-list-item[_ngcontent-%COMP%]:not(.highlighted):hover{background-color:var(--%NS%color-background-hover)}[_nghost-%COMP%]   mat-list-item.highlighted[_ngcontent-%COMP%]{background-color:var(--%NS%color-background-pressed)}[_nghost-%COMP%]   .suggestion-replace[_ngcontent-%COMP%]{cursor:pointer}[_nghost-%COMP%]   .suggestion-replace[_ngcontent-%COMP%]:hover{color:var(--%NS%color-foreground-link)}`]})}return e})();var Gn=(e,o)=>[e,o];function Wn(e,o){e&1&&(y$1(0,`span`,7),P(1,`translate`),R(2),P(3,`translate`),w$1()),e&2&&(U(`matTooltip`,B(1,2,`VS_SIMPLE_FIELD_REMOVED_MESSAGE_TOOLTIP`)),v(2),Le(` `,B(3,4,`VS_SIMPLE_FIELD_REMOVED_MESSAGE`),` `))}function $n(e,o){e&1&&(y$1(0,`span`,7),P(1,`translate`),R(2),P(3,`translate`),w$1()),e&2&&(U(`matTooltip`,B(1,2,`VS_SIMPLE_FIELD_NO_DATA_MESSAGE_TOOLTIP`)),v(2),Le(` `,B(3,4,`VS_SIMPLE_FIELD_NO_DATA_MESSAGE`),` `))}function Qn(e,o){if(e&1&&(y$1(0,`i`,3),W(1,Wn,4,6,`span`,7)(2,$n,4,6,`span`,7),w$1()),e&2){let t=E(),i=Ut(0);v(),K(i.confirmationStatus===t.ConfirmationStatus.Confirmed?1:2)}}function qn(e,o){e&1&&(y$1(0,`mat-error`,11),R(1),P(2,`translate`),w$1()),e&2&&(v(),Le(` `,B(2,1,`VS_TABLE_FIELD_MISSING_CELL_VALUE_ERROR_MSG`),` `))}function Kn(e,o){if(e&1&&(y$1(0,`div`,10),W(1,qn,3,3,`mat-error`,11),w$1()),e&2){E();let t=Ut(6),i=E();v(),K(t===i.ValidationCode.InvalidCells?1:-1)}}function Yn(e,o){if(e&1&&(y$1(0,`div`,8)(1,`span`),R(2),P(3,`translate`),w$1(),y$1(4,`mat-icon`,9),R(5,`apps`),w$1()(),Nn(6),W(7,Kn,2,1,`div`,10)),e&2){v(2),De(B(3,2,`VS_TABLE_FIELD_TITLE`)),v(4);let t=Pn$1(E().validationError());v(),K(t?7:-1)}}function Zn(e,o){if(e&1&&(wr(0,4),Ee(1,`ui-du-vs-classic-validator-notes`,12),Dr()),e&2){let t=E(),i=Ut(0),n=Ut(7),a=Ut(8);v(),U(`fieldId`,i.id)(`taxonomy`,n)(`notes`,a)(`appInReadonlyMode`,t.readonly())}}function Jn(e,o){if(e&1){let t=We$1();Nn(0),P(1,`translate`),Nn(2),P(3,`uiHotkeysComboDisplay`),y$1(4,`button`,13),G(`click`,function(){fe(t);let n=E();return ge(n.revertToPreviousValue())}),y$1(5,`mat-icon`),R(6,`undo`),w$1()(),Nn(7),P(8,`translate`),y$1(9,`button`,14),Ee(10,`mat-icon`,15),w$1()}if(e&2){let t,i=E(),n=B(1,5,`VS_SIMPLE_FIELD_REVERT_TOOLTIP`),a=B(3,7,(t=i.hotkeys())==null||t.revert==null?null:t.revert.combos);v(4),ym(`aria-label`,n),U(`matTooltip`,ro(11,Gn,n,a).join(` `))(`disabled`,!i.hasHistory());let c=B(8,9,`VS_SIMPLE_FIELD_CREATE_NEW_TABLE_VALUE_TOOLTIP`);v(5),ym(`aria-label`,c),U(`matTooltip`,c)}}function ta(e,o){if(e&1){let t=We$1();y$1(0,`ui-compact-actions-menu`,16),G(`revert`,function(){fe(t);let n=E();return ge(n.revertToPreviousValue())})(`remove`,function(){fe(t);let n=E();return ge(n.removeExtractedValue())}),w$1()}if(e&2){let t=E(),i=Ut(1);U(`disableRevert`,!t.hasHistory())(`disableRemove`,i)(`displayChange`,!1)(`displayTextDirection`,!1)(`displayReverseWords`,!1)(`shouldAddInsteadOfChange`,!0)(`hotkeys`,t.hotkeys())}}var on=(()=>{class e extends qi{removeExtractedValue(){let t=this.field().id;this._extractionManagerService.setSelectedValue(t);let i=this.field(),n=[...i.valueIds,i.headerRowId];this._extractionManagerService.removeExtractedValues(t,n,void 0,!0),this._tableService.isTableEditorVisible.set(!1)}static ɵfac=(()=>{let t;return function(n){return(t||(t=Mt(e)))(n||e)}})();static ɵcmp=Z({type:e,selectors:[[`ui-du-vs-classic-table-value`]],hostAttrs:[1,`ui-table-value`],features:[Dt],decls:13,vars:12,consts:[[3,`click`,`field`,`taxonomy`,`value`,`valueIndex`,`readonly`],[`ngProjectAs`,`content`,5,[`content`]],[1,`content-wrapper`],[`data-testid`,`missing-value-message`,1,`text`],[`ngProjectAs`,`validator-notes-value-level`,5,[`validator-notes-value-level`]],[`ngProjectAs`,`post-suffix-content`,5,[`post-suffix-content`]],[3,`disableRevert`,`disableRemove`,`displayChange`,`displayTextDirection`,`displayReverseWords`,`shouldAddInsteadOfChange`,`hotkeys`],[3,`matTooltip`],[1,`top-side`],[`fontSet`,`material-icons-outlined`],[1,`bottom-side`],[`data-testid`,`error`],[`data-testid`,`validator-notes`,1,`validator-notes`,3,`fieldId`,`taxonomy`,`notes`,`appInReadonlyMode`],[`mat-icon-button`,``,`data-testid`,`missing-value-revert`,3,`click`,`aria-label`,`matTooltip`,`disabled`],[`mat-icon-button`,``,`data-testid`,`missing-value-add`,3,`aria-label`,`matTooltip`],[`svgIcon`,`ui_add_grid`],[3,`revert`,`remove`,`disableRevert`,`disableRemove`,`displayChange`,`displayTextDirection`,`displayReverseWords`,`shouldAddInsteadOfChange`,`hotkeys`]],template:function(i,n){if(i&1&&(Nn(0)(1),y$1(2,`ui-du-vs-classic-value-shell`,0),G(`click`,function(){return n.openTableEditor()}),wr(3,1),y$1(4,`div`,2),W(5,Qn,3,1,`i`,3)(6,Yn,8,5),w$1(),Dr(),Nn(7)(8),W(9,Zn,2,4,`ng-container`,4),wr(10,5),W(11,Jn,11,14)(12,ta,1,7,`ui-compact-actions-menu`,6),Dr(),w$1()),i&2){let a=Pn$1(n.field());v();let c=Pn$1(!a.valueIds.length);v(),U(`field`,a)(`taxonomy`,n.taxonomy())(`value`,n.dummyPrimaryValue())(`valueIndex`,0)(`readonly`,n.readonly()),v(3),K(c?5:6),v(2);let d=Pn$1(n.validatorNotesTaxonomy());v(),Pn$1(n.validatorNotes()),v(),K(d&&d.enabled&&d.level===n.validatorNotesLevel.Value&&!c?9:-1),v(2),K(c?11:n.readonly()?-1:12)}},dependencies:[On$1,mn$1,Io,Si$1,Ln$1,qn$1,Ol,vv,ce,di,Tnn,lt,c5],styles:[`[_nghost-%COMP%]   .content-wrapper[_ngcontent-%COMP%]{display:flex;flex-direction:column;flex-grow:1;padding-left:8px;justify-content:center}[_nghost-%COMP%]   .content-wrapper[_ngcontent-%COMP%]   .top-side[_ngcontent-%COMP%]{display:flex;justify-content:flex-end;align-items:center;flex-grow:1;gap:12px;color:var(--%NS%color-foreground-secondary)}[_nghost-%COMP%]   .content-wrapper[_ngcontent-%COMP%]   .bottom-side[_ngcontent-%COMP%]{flex-grow:1;font-size:var(--%NS%apollo-font-xs-size)}[_nghost-%COMP%]   .content-wrapper[_ngcontent-%COMP%]   .bottom-side[_ngcontent-%COMP%]   .text[_ngcontent-%COMP%]{color:var(--%NS%color-foreground-secondary)}[_nghost-%COMP%]   .content-wrapper.no-values[_ngcontent-%COMP%]{flex-direction:row;padding-left:0}`]})}return e})();var ia=e=>({key:e});var ea=(e,o)=>o.id;function na(e,o){e&1&&(y$1(0,`mat-icon`,17),P(1,`translate`),R(2,` anchor `),w$1()),e&2&&U(`matTooltip`,qa$1(B(1,2,`VS_FIELD_EDIT_CAPABILITIES_ANCHORS_TOOLTIP`)))}function aa(e,o){e&1&&(y$1(0,`mat-icon`,18),P(1,`translate`),R(2,`crop_free`),w$1()),e&2&&U(`matTooltip`,qa$1(B(1,2,`VS_FIELD_EDIT_CAPABILITIES_AREA_ONLY_TOOLTIP`)))}function sa(e,o){e&1&&(y$1(0,`mat-icon`,19),P(1,`translate`),R(2,`short_text`),w$1()),e&2&&U(`matTooltip`,qa$1(B(1,2,`VS_FIELD_EDIT_CAPABILITIES_TOKENS_ONLY_TOOLTIP`)))}function la(e,o){if(e&1&&(y$1(0,`span`,6),W(1,na,3,4,`mat-icon`,17),W(2,aa,3,4,`mat-icon`,18),W(3,sa,3,4,`mat-icon`,19),w$1()),e&2){E();let t=Ut(5);v(),K(t.anchor?1:-1),v(),K(t.area?2:-1),v(),K(t.tokens?3:-1)}}function oa(e,o){e&1&&(y$1(0,`mat-chip`,8),R(1),P(2,`translate`),w$1()),e&2&&(v(),Le(` `,B(2,1,`TAXO_FIELD_DEFAULT_VALUE`),` `))}function ra(e,o){e&1&&(y$1(0,`mat-chip`,9),R(1),P(2,`translate`),w$1()),e&2&&(v(),Le(` `,B(2,1,`VS_FIELD_VALUE_VALIDATED_CHIP`),` `))}function ma(e,o){if(e&1){let t=We$1();Nn(0),P(1,`uiHotkeysComboDisplay`),y$1(2,`ui-counter`,20),P(3,`translate`),G(`click`,function(){fe(t);let n=E();return ge(n.toggleSuggestions())}),w$1()}if(e&2){let t,i=E(),n=B(1,5,(t=i.toggleSuggestionsShortcut())==null?null:t.combos)??``;v(2),U(`tooltip`,ga$1(``,B(3,7,`VS_FIELD_VALUE_SUGGESTION_COUNTER_TOOLTIP`),` `,n))(`active`,i.suggestionsOpen())(`value`,i.suggestions().length)}}function ca(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-validator-notes`,21),e&2){E();let t=Ut(0),i=Ut(1),n=E(),a=Ut(2);U(`fieldId`,a.id)(`taxonomy`,t)(`notes`,i)(`appInReadonlyMode`,n.readonly())}}function da(e,o){if(e&1&&(Nn(0)(1),W(2,ca,1,4,`ui-du-vs-classic-validator-notes`,21)),e&2){let t=E(),i=Ut(2),n=Ut(3),a=Pn$1(n.validatorNotes);v(),Pn$1(i.validatorNotes),v(),K(a&&a.enabled&&a.level===t.ValidatorNotesLevel.Field?2:-1)}}function ha(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-table-value`,14),e&2){let t=E(),i=Ut(2),n=Ut(3),a=i.valueIds.length?(t.readonly()?`readonly-`:``)+`field-value_0_0`:`missing-field-value`;U(`field`,i)(`taxonomy`,n)(`readonly`,t.readonly()),te(`data-testid`,a)}}function pa(e,o){e&1&&R(0,` Field Groups are not supported in classic `)}function _a(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-readonly-value`,22),e&2){E(3);let t=Ut(2),i=Ut(3);U(`field`,t)(`taxonomy`,i)(`value`,null)(`valueIndex`,-1)}}function ga(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-missing-value`,23),e&2){E(3);let t=Ut(2),i=Ut(3);U(`field`,t)(`taxonomy`,i)(`valueIndex`,-1)}}function ua(e,o){if(e&1&&W(0,_a,1,4,`ui-du-vs-classic-readonly-value`,22)(1,ga,1,3,`ui-du-vs-classic-missing-value`,23),e&2){let t=E(2);K(t.readonly()?0:1)}}function ba(e,o){if(e&1&&on$1(0,pa,1,0,null,null,xr,!1,ua,2,1),e&2){E();let t=Ut(2);rn$1(t.valueIds)}}function fa(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-readonly-value`,24),e&2){let t=E(),i=t.$implicit,n=t.$index,a=Ut(0),c=E(2),d=Ut(2),p=Ut(3);U(`field`,d)(`taxonomy`,p)(`value`,i)(`valueIndex`,c.parentValueIndex()??n),te(`data-testid`,a)}}function va(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-anchor-value`,24),e&2){let t=E(2),i=t.$implicit,n=t.$index,a=Ut(0),c=E(2),d=Ut(2),p=Ut(3);U(`field`,d)(`taxonomy`,p)(`value`,i)(`valueIndex`,c.parentValueIndex()??n),te(`data-testid`,a)}}function xa(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-simple-value`,24),e&2){let t=E(2),i=t.$implicit,n=t.$index,a=Ut(0),c=E(2),d=Ut(2),p=Ut(3);U(`field`,d)(`taxonomy`,p)(`value`,i)(`valueIndex`,c.parentValueIndex()??n),te(`data-testid`,a)}}function ya(e,o){if(e&1&&W(0,va,1,5,`ui-du-vs-classic-anchor-value`,24)(1,xa,1,5,`ui-du-vs-classic-simple-value`,24),e&2){let t=E().$implicit;K(t.isAnchorBased?0:1)}}function wa(e,o){e&1&&Ee(0,`mat-divider`)}function ka(e,o){if(e&1&&(Nn(0),W(1,fa,1,5,`ui-du-vs-classic-readonly-value`,24)(2,ya,2,1),W(3,wa,1,0,`mat-divider`)),e&2){let t=o.$index,i=o.$count,n=E(2),a=Ut(3);Pn$1(`ui-value`+t),v(),K(n.readonly()?1:a.type!==n.TaxonomyDefinitionType.FieldGroup&&a.type!==n.TaxonomyDefinitionType.Table?2:-1),v(2),K(t!==i-1?3:-1)}}function Ca(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-readonly-value`,22),e&2){E(3);let t=Ut(2),i=Ut(3);U(`field`,t)(`taxonomy`,i)(`value`,null)(`valueIndex`,-1)}}function Sa(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-missing-value`,23),e&2){E(3);let t=Ut(2),i=Ut(3);U(`field`,t)(`taxonomy`,i)(`valueIndex`,-1)}}function Ta(e,o){if(e&1&&W(0,Ca,1,4,`ui-du-vs-classic-readonly-value`,22)(1,Sa,1,3,`ui-du-vs-classic-missing-value`,23),e&2){let t=E(2),i=Ut(4);K(t.readonly()?0:i?-1:1)}}function Ma(e,o){if(e&1&&on$1(0,ka,4,3,null,null,ea,!1,Ta,2,1),e&2){let t=E();rn$1(t.fieldValues())}}function Na(e,o){if(e&1){let t=We$1();Nn(0),P(1,`translate`),y$1(2,`div`,15)(3,`button`,25),P(4,`uiHotkeysComboDisplay`),G(`click`,function(){fe(t);let n=E();return ge(n.addNewValueToField())}),y$1(5,`mat-icon`),R(6,`library_add`),w$1()()()}if(e&2){let t,i=E(),n=Ut(3),a=B(1,4,i.multiValueButtonTooltip()),c=n.requiresReference?`create-value-with-reference`:`create-value-without-reference`;v(3),U(`matTooltip`,a+` `+B(4,6,(t=i.addValueShortcut())==null?null:t.combos))(`disabled`,!i.canAddNewValue()),te(`data-testid`,c)(`aria-label`,a)}}function Ia(e,o){if(e&1){let t=We$1();y$1(0,`mat-card`,16)(1,`mat-card-content`)(2,`ui-du-vs-classic-suggestions`,26),G(`closed`,function(){fe(t);let n=E();return ge(n.closeSuggestions())}),w$1()()()}if(e&2){let t=E(),i=Ut(2),n=Ut(3);v(2),U(`field`,i)(`taxonomy`,n)(`readonly`,t.readonly())}}var rn=(()=>{class e extends Er{ExtractionSource=gn;ConfirmationStatus=Oe;assignHotkeyTooltip=M(()=>this.assignHotkey()!=null?`VS_FIELD_COLOR_CODED_HOTKEY_TOOLTIP`:`VS_FIELD_COLOR_CODED_HOTKEY_MISSING_TOOLTIP`);_isAnchorSelectionModeEnabled=this._featureFlagsService.enabledAsSignal(`fe-vs-anchor-selection-mode`);capabilityIcons=M(()=>JXt(this._configurationsManagerService.getFieldCustomization(this.field().fieldId).referenceEditModes,this._isAnchorSelectionModeEnabled()));suggestionsOpen=$o(()=>this.isSelected()&&this.hasSuggestions()&&!1);suggestions=M(()=>{let t=this.field();return this._extractionManagerService.suggestionsByParentId()[t.id]??[]});canShowSuggestions=M(()=>this.hasSuggestions()&&this.field().type===j.Field&&this.taxonomy().type===Te.Field);toggleSuggestionsShortcut=M(()=>this._vsKeyboardShortcutsService.fields()?.toggleSuggestions);constructor(){super(),St(t=>{let i=this._registerClassicHotKeys();t(()=>i?.unsubscribe())})}toggleSuggestions(){this.suggestionsOpen.update(t=>!t)}closeSuggestions(){this.suggestionsOpen.set(!1)}_registerClassicHotKeys(){let i=[this.toggleSuggestionsShortcut()].filter(ve);return this._vsKeyboardShortcutsService.listen$(i).pipe(Y(()=>this.isSelected()&&this.canShowSuggestions())).subscribe(n=>{this._vsKeyboardShortcutsService.recordPress(n),this.toggleSuggestions()})}static ɵfac=function(i){return new(i||e)};static ɵcmp=Z({type:e,selectors:[[`ui-du-vs-classic-field`]],features:[Dt],decls:31,vars:37,consts:[[1,`ui-field`],[1,`data-point`],[`appearance`,`outlined`,1,`field-card`],[1,`header-container`],[1,`name-container`],[3,`hotkey`,`bgColor`,`tooltip`],[1,`edit-reference-capabilities-icon`],[`uiDuSharedSetTitleWhenEllipsesActive`,``,`data-testid`,`field-name`,1,`field-name`],[`data-testid`,`defaulted-chip`,`disableRipple`,`true`,1,`chip-mini`,`validated-chip`],[`data-testid`,`validated-chip`,`disableRipple`,`true`,1,`chip-mini`,`validated-chip`],[1,`field-suggestion-count`,3,`tooltip`,`active`,`value`],[1,`tail-container`],[3,`ruleSet`],[`data-testid`,`field-values`,1,`values`],[3,`field`,`taxonomy`,`readonly`],[1,`add-value`],[`appearance`,`outlined`,1,`field-suggestions-card`],[`data-testid`,`capabilities-icon-anchor`,3,`matTooltip`],[`data-testid`,`capabilities-icon-area`,`color`,`warn`,3,`matTooltip`],[`data-testid`,`capabilities-icon-tokens`,`color`,`primary`,3,`matTooltip`],[1,`field-suggestion-count`,3,`click`,`tooltip`,`active`,`value`],[`data-testid`,`validator-notes`,1,`validator-notes`,3,`fieldId`,`taxonomy`,`notes`,`appInReadonlyMode`],[`data-testid`,`readonly-missing-field-value`,3,`field`,`taxonomy`,`value`,`valueIndex`],[`data-testid`,`missing-field-value`,3,`field`,`taxonomy`,`valueIndex`],[3,`field`,`taxonomy`,`value`,`valueIndex`],[`mat-icon-button`,``,`color`,`primary`,3,`click`,`matTooltip`,`disabled`],[3,`closed`,`field`,`taxonomy`,`readonly`]],template:function(i,n){if(i&1&&(Nn(0),P(1,`uiHotkeysComboDisplay`),Nn(2)(3)(4)(5),y$1(6,`div`,0)(7,`div`,1)(8,`mat-card`,2)(9,`mat-card-content`)(10,`div`,3)(11,`div`,4),Ee(12,`ui-hotkey-box`,5),P(13,`translate`),W(14,la,4,3,`span`,6),y$1(15,`span`,7),R(16),P(17,`translate`),w$1(),y$1(18,`mat-chip-listbox`),W(19,oa,3,3,`mat-chip`,8)(20,ra,3,3,`mat-chip`,9),w$1(),W(21,ma,4,9,`ui-counter`,10),w$1(),y$1(22,`div`,11),Ee(23,`ui-du-vs-classic-field-rule-set`,12),w$1()(),W(24,da,3,3),y$1(25,`div`,13),W(26,ha,1,4,`ui-du-vs-classic-table-value`,14)(27,ba,3,1)(28,Ma,3,1),w$1(),W(29,Na,7,8,`div`,15),w$1()(),W(30,Ia,3,3,`mat-card`,16),w$1()()),i&2){let a,c=Vi(1,23,(a=n.assignHotkey())==null?null:a.combos,!1)??``;v(2);let d=Pn$1(n.field());v();let p=Pn$1(n.taxonomy()),S=n.isSelected();v();let w=Pn$1(p.type===n.TaxonomyDefinitionType.DocumentType);v();let F=Pn$1(n.capabilityIcons());v(),te(`data-testid`,w?`doc-type-field`:`field`),v(2),Ni$1(`border-left-color`,S?p.color:null),ue(`mat-elevation-z0-custom`,S)(`mat-elevation-z0`,!S),v(3),Ni$1(`border-color`,S?p.color:`transparent`),v(),U(`hotkey`,c)(`bgColor`,p.color)(`tooltip`,Vi(13,30,n.assignHotkeyTooltip(),Un$1(35,ia,c))),v(2),K(F?14:-1),v(2),Le(` `,w?B(17,33,`VS_DOCTYPE_LABEL`):p.name,` `),v(3),K(d.dataSource===n.ExtractionSource.Defaulted?19:!d.valueIds.length&&d.confirmationStatus===n.ConfirmationStatus.Confirmed?20:-1),v(2),K(n.hasSuggestions()&&d.type===n.ValueType.Field&&p.type===n.TaxonomyDefinitionType.Field?21:-1),v(2),U(`ruleSet`,p.type===n.TaxonomyDefinitionType.DocumentType?void 0:p.ruleSet),v(),K(p.type!==n.TaxonomyDefinitionType.DocumentType?24:-1),v(),ue(`full-height`,d.valueIds.length===1),v(),K(p.type===n.TaxonomyDefinitionType.Table&&d.type===n.ValueType.Table?26:p.type===n.TaxonomyDefinitionType.FieldGroup&&d.type===n.ValueType.FieldGroup?27:28),v(3),K(!n.readonly()&&p.type!==n.TaxonomyDefinitionType.DocumentType&&p.type!==n.TaxonomyDefinitionType.Table&&p.multiValued&&d.valueIds.length?29:-1),v(),K(n.suggestionsOpen()&&d.type===n.ValueType.Field&&p.type===n.TaxonomyDefinitionType.Field?30:-1)}},dependencies:[On$1,mn$1,Io,Si$1,Ln$1,qn$1,zN,kH,TH,CH,Kv,vye,hS,Cv,Wst,Hbe,Ei,Ya$1,di,ln,mr,Yo,Sr,on,ga$2,sn,lt,c5],styles:[`.ui-field[_ngcontent-%COMP%]{display:flex;padding:4px 4px 4px 8px;transition:background-color .2s cubic-bezier(.35,0,.25,1);background-color:var(--%NS%color-background)}.ui-field[_ngcontent-%COMP%]:hover{background-color:var(--%NS%color-background-hover)}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]{display:flex;justify-content:space-between;align-items:center;color:var(--%NS%color-foreground)}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]{display:flex;flex:1 0 155px;flex-wrap:wrap;min-height:40px;margin-right:4px;box-sizing:border-box;align-items:center;font-weight:500;border-left:4px solid;white-space:nowrap}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]   .ui-hotkey-box[_ngcontent-%COMP%]{margin-left:8px;margin-right:12px}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]   .validated-chip[_ngcontent-%COMP%]{font-size:var(--%NS%apollo-font-s-size)}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]   .mdc-evolution-chip-set__chips[_ngcontent-%COMP%]{flex-wrap:nowrap}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]   .edit-reference-capabilities-icon[_ngcontent-%COMP%]{display:flex;flex-direction:row-reverse;margin-right:5px}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]   .edit-reference-capabilities-icon[_ngcontent-%COMP%] > .mat-icon[_ngcontent-%COMP%]{height:var(--%NS%apollo-icon-xs);width:var(--%NS%apollo-icon-xs);font-size:var(--%NS%apollo-icon-xs);display:block;padding:var(--%NS%apollo-pad-s);cursor:help;border:2px solid transparent;border-radius:50%;background:var(--%NS%color-background-secondary);border-color:var(--%NS%color-border-de-emp)}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]   .edit-reference-capabilities-icon[_ngcontent-%COMP%] > .mat-icon[_ngcontent-%COMP%]:not(:first-child){margin-right:-5px}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]   .edit-reference-capabilities-icon[_ngcontent-%COMP%] > .mat-icon[_ngcontent-%COMP%]:hover{transform:scale(1.1)}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]   .field-name[_ngcontent-%COMP%]{margin-right:10px}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .name-container[_ngcontent-%COMP%]   .field-suggestion-count[_ngcontent-%COMP%]{margin-right:2px}.ui-field[_ngcontent-%COMP%]   .header-container[_ngcontent-%COMP%]   .tail-container[_ngcontent-%COMP%]{display:flex;align-items:center}.ui-field[_ngcontent-%COMP%]   .validator-notes[_ngcontent-%COMP%]{width:100%}.ui-field[_ngcontent-%COMP%]   .data-point[_ngcontent-%COMP%]{flex-grow:1}.ui-field[_ngcontent-%COMP%]   .data-point[_ngcontent-%COMP%]   .mat-mdc-card.field-card[_ngcontent-%COMP%]{width:100%;border:0 none;background-color:transparent}.ui-field[_ngcontent-%COMP%]   .data-point[_ngcontent-%COMP%]   .mat-mdc-card.field-card[_ngcontent-%COMP%] > .mat-mdc-card-content[_ngcontent-%COMP%]{padding:0}.ui-field[_ngcontent-%COMP%]   .data-point[_ngcontent-%COMP%]   .mat-mdc-card.field-card.field-suggestions-card[_ngcontent-%COMP%]{margin-top:-.5em;margin-left:4px;max-height:230px;overflow-y:auto;max-width:calc(100% - 39px);box-shadow:0 11px 15px -7px #0003,0 24px 38px 3px #00000024,0 9px 46px 8px #0000001f}.ui-field[_ngcontent-%COMP%]   .data-point[_ngcontent-%COMP%]   .manual-extraction-tools[_ngcontent-%COMP%]{display:flex;justify-content:flex-end;padding:0 4px}.ui-field[_ngcontent-%COMP%]   .mat-elevation-z0-custom[_ngcontent-%COMP%]{box-shadow:0 2px 1px #0003}.ui-field[_ngcontent-%COMP%]   .add-value[_ngcontent-%COMP%]{display:flex;justify-content:flex-end}`]})}return e})();var Ea=[`fieldsContainer`];var mn=e=>({selectedThreshold:e});var Oa=(e,o)=>({notConfirmedFields:e,notConfirmedTables:o});var Va=e=>({notConfirmedFields:e});var La=e=>({notConfirmedTables:e});var Oi=(e,o)=>o.id;function Aa(e,o){if(e&1){let t=We$1();y$1(0,`div`,2),Ee(1,`ui-du-vs-classic-confidence-switch`),y$1(2,`ui-threshold-picker`,5),P(3,`translate`),G(`valueChange`,function(n){fe(t);let a=E();return ge(a.onConfidenceThresholdChange(n))}),w$1()()}if(e&2){let t=E();v(2),U(`tooltip`,B(3,2,`VS_EXTRACTION_RESULTS_CONFIDENCE_THRESHOLD_TOOLTIP`))(`value`,t.confidenceThresholdValue())}}function Ra(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-field`,6),e&2){let t=E(2);U(`field`,t.documentTypeField())(`readonly`,t.readonly()),te(`data-field-id`,t.documentTypeField().id)}}function Da(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-field`,15),e&2){let t=o.$implicit,i=o.$index,n=E(3);U(`field`,t)(`readonly`,n.readonly()),te(`data-testid`,`invalid_field_`+i+`_`+t.fieldId)(`data-field-id`,t.id)}}function Pa(e,o){if(e&1&&on$1(0,Da,1,4,`ui-du-vs-classic-field`,15,Oi),e&2){let t=E(2);rn$1(t.groupingFieldsService.invalidFields())}}function Fa(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-field`,15),e&2){let t=o.$implicit,i=o.$index,n=E(3);U(`field`,t)(`readonly`,n.readonly()),te(`data-testid`,`valid_field_`+i+`_`+t.fieldId)(`data-field-id`,t.id)}}function za(e,o){if(e&1&&on$1(0,Fa,1,4,`ui-du-vs-classic-field`,15,Oi),e&2){let t=E(2);rn$1(t.groupingFieldsService.validFields())}}function Ba(e,o){if(e&1){let t=We$1();W(0,Ra,1,3,`ui-du-vs-classic-field`,6),y$1(1,`mat-accordion`,7)(2,`mat-expansion-panel`,8),G(`opened`,function(){fe(t);let n=E();return ge(n.invalidGroupExpanded.set(!0))})(`closed`,function(){fe(t);let n=E();return ge(n.invalidGroupExpanded.set(!1))}),y$1(3,`mat-expansion-panel-header`,9),P(4,`translate`),y$1(5,`mat-panel-title`,10)(6,`span`),R(7),P(8,`translate`),w$1(),Ee(9,`ui-du-vs-classic-expand-icon`,11),w$1()(),At(10,Pa,2,0,`ng-template`,12),w$1(),y$1(11,`mat-expansion-panel`,13),G(`opened`,function(){fe(t);let n=E();return ge(n.validGroupExpanded.set(!0))})(`closed`,function(){fe(t);let n=E();return ge(n.validGroupExpanded.set(!1))}),y$1(12,`mat-expansion-panel-header`,14),P(13,`translate`),y$1(14,`mat-panel-title`,10)(15,`span`),R(16),P(17,`translate`),w$1(),Ee(18,`ui-du-vs-classic-expand-icon`,11),w$1()(),At(19,za,2,0,`ng-template`,12),w$1()()}if(e&2){let t=E();K(t.documentTypeField()?0:-1),v(2),U(`expanded`,t.invalidGroupExpanded()),v(),U(`matTooltip`,Vi(4,11,t.invalidFieldsTooltip(),Un$1(21,mn,t.confidenceThresholdValue()))),v(4),Ns(``,B(8,14,`VS_EXTRACTION_RESULTS_INVALID_FIELDS_GROUP_TITLE`),` (`,t.groupingFieldsService.invalidFields().length,`)`),v(2),U(`expanded`,t.invalidGroupExpanded()),v(2),U(`expanded`,t.validGroupExpanded()),v(),U(`matTooltip`,Vi(13,16,t.validFieldsTooltip(),Un$1(23,mn,t.confidenceThresholdValue()))),v(4),Ns(``,B(17,19,`VS_EXTRACTION_RESULTS_VALID_FIELDS_GROUP_TITLE`),` (`,t.groupingFieldsService.validFields().length,`)`),v(2),U(`expanded`,t.validGroupExpanded())}}function Ua(e,o){if(e&1&&Ee(0,`ui-du-vs-classic-field`,15),e&2){let t=o.$implicit,i=o.$index,n=E(2),a=t.fieldId===n.documentTypeTaxonomy()?.id,c=n.shouldHideDocumentTypeField()?i:i-1,d=a?`doc-type-field`:`field`+c;ue(`document-type-field`,a),U(`field`,t)(`readonly`,n.readonly()),te(`data-testid`,d)(`data-field-id`,t.id)}}function Ha(e,o){if(e&1&&on$1(0,Ua,1,6,`ui-du-vs-classic-field`,16,Oi),e&2){let t=E();rn$1(t.fieldValuesToRender())}}function Xa(e,o){if(e&1){let t=We$1();y$1(0,`button`,23),P(1,`translate`),P(2,`uiHotkeysComboDisplay`),G(`click`,function(){fe(t);let n=E(3);return ge(n.onDiscardChanges())}),R(3),P(4,`translate`),w$1()}if(e&2){let t,i=E(3);U(`matTooltip`,ga$1(``,B(1,5,`VS_EXTRACTION_RESULTS_DISCARD_CHANGES_TOOLTIP`),` `,B(2,7,(t=i.discardChangesShortcut())==null?null:t.combos)))(`disabled`,!i.canDiscardChanges()),v(3),Le(` `,B(4,9,`VS_EXTRACTION_RESULT_DISCARD_CHANGES_BUTTON`),` `)}}function ja(e,o){e&1&&(y$1(0,`span`,25),R(1,`VS_EXTRACTION_RESULTS_MAIN_SAVEDRAFT_LOADING_STATE_BUTTON`),w$1())}function Ga(e,o){e&1&&(y$1(0,`span`,25),R(1,`VS_EXTRACTION_RESULTS_MAIN_SAVEDRAFT_BUTTON`),w$1())}function Wa(e,o){if(e&1){let t=We$1();y$1(0,`button`,24),P(1,`translate`),P(2,`uiHotkeysComboDisplay`),G(`click`,function(){fe(t);let n=E(3);return ge(n.onSave())}),W(3,ja,2,0,`span`,25)(4,Ga,2,0,`span`,25),w$1()}if(e&2){let t,i=E(3),n=i.saveMode()===i.SavingState.ASDRAFT&&i.isSaving();U(`matTooltip`,ga$1(``,B(1,6,`VS_EXTRACTION_RESULTS_MAIN_SAVEDRAFT_BUTTON_TOOLTIP`),` `,B(2,8,(t=i.saveAsDraftExtractionResultsShortcut())==null?null:t.combos)))(`disabled`,!i.canSave())(`progressButtonLoading`,n),v(3),K(n?3:4)}}function $a(e,o){e&1&&(y$1(0,`span`,25),R(1,`VS_EXTRACTION_RESULTS_MAIN_SAVE_LOADING_STATE_BUTTON`),w$1())}function Qa(e,o){e&1&&(y$1(0,`span`,25),R(1,`VS_EXTRACTION_RESULTS_MAIN_SAVE_BUTTON`),w$1())}function qa(e,o){if(e&1){let t=We$1();Nn(0),P(1,`translate`),P(2,`translate`),P(3,`uiHotkeysComboDisplay`),y$1(4,`div`)(5,`button`,26),G(`click`,function(){fe(t);let n=E(3);return ge(n.onSubmit())}),W(6,$a,2,0,`span`,25)(7,Qa,2,0,`span`,25),w$1()()}if(e&2){let t,i=E(3),n=i.hasInvalidRules()?B(1,4,`VS_SAVE_BUSINESS_RULES_VALIDATION_ERROR`):B(2,6,`VS_EXTRACTION_RESULTS_MAIN_SAVE_BUTTON_TOOLTIP`)+` `+B(3,8,(t=i.saveExtractionResultsShortcut())==null?null:t.combos),a=i.saveMode()===i.SavingState.SUBMIT&&i.isSaving();v(5),U(`matTooltip`,n)(`disabled`,!i.canSave()||i.hasInvalidRules())(`progressButtonLoading`,a),v(),K(a?6:7)}}function Ka(e,o){if(e&1){let t=We$1();y$1(0,`button`,27),P(1,`translate`),P(2,`uiHotkeysComboDisplay`),G(`click`,function(){fe(t);let n=E(3);return ge(n.onReportException())}),R(3,` ! `),w$1()}if(e&2){let t,i=E(3);U(`matTooltip`,ga$1(``,B(1,4,`VS_EXTRACTION_RESULTS_REPORT_DOCUMENT_AS_EXCEPTION_TOOLTIP`),` `,B(2,6,(t=i.reportDocumentAsExceptionShortcut())==null?null:t.combos)))(`disabled`,i.isSaving()||i.isFormattingDerivedParts())}}function Ya(e,o){if(e&1&&(y$1(0,`div`,17),W(1,Xa,5,11,`button`,19),y$1(2,`div`,20),W(3,Wa,5,10,`button`,21),W(4,qa,8,10,`div`),w$1(),W(5,Ka,4,8,`button`,22),w$1()),e&2){let t=E(2);v(),K(t.shouldHideDiscardButton()?-1:1),v(2),K(t.enableSaveAsDraft()?3:-1),v(),K(t.shouldHideSubmitButton()?-1:4),v(),K(!t.shouldHideReportAsExceptionButton()&&t.isReportExceptionAllowed()?5:-1)}}function Za(e,o){if(e&1&&(R(0),P(1,`translate`)),e&2){let t=E(3);Le(` `,Vi(1,1,`VS_EXTRACTION_RESULTS_UNCONFIRMED_REGULAR_AND_TABLE_FIELDS_DECIDE_MESSAGE`,ro(4,Oa,t.numberOfUnconfirmedRegularValues(),t.numberOfUnconfirmedTableValues())),` `)}}function Ja(e,o){if(e&1&&(R(0),P(1,`translate`)),e&2){let t=E(3);Le(` `,Vi(1,1,`VS_EXTRACTION_RESULTS_UNCONFIRMED_REGULAR_FIELDS_DECIDE_MESSAGE`,Un$1(4,Va,t.numberOfUnconfirmedRegularValues())),` `)}}function ts(e,o){if(e&1&&(R(0),P(1,`translate`)),e&2){let t=E(3);Le(` `,Vi(1,1,`VS_EXTRACTION_RESULTS_UNCONFIRMED_TABLE_FIELDS_DECIDE_MESSAGE`,Un$1(4,La,t.numberOfUnconfirmedTableValues())),` `)}}function is(e,o){if(e&1){let t=We$1();y$1(0,`div`,18)(1,`div`,28)(2,`span`),W(3,Za,2,7)(4,Ja,2,6)(5,ts,2,6),w$1(),y$1(6,`span`,25),R(7,` VS_EXTRACTION_RESULTS_UNCONFIRMED_FIELDS_CONTINUE_QUESTION `),w$1()(),y$1(8,`div`,29)(9,`button`,30),G(`click`,function(){fe(t);let n=E(2);return ge(n.onContinueAndSave())}),R(10),P(11,`translate`),w$1(),y$1(12,`button`,31),G(`click`,function(){fe(t);let n=E(2);return ge(n.onCancelDecisionMode())}),R(13),P(14,`translate`),w$1()()()}if(e&2){let t=E(2);v(3),K(t.numberOfUnconfirmedRegularValues()>0&&t.numberOfUnconfirmedTableValues()>0?3:t.numberOfUnconfirmedRegularValues()>0?4:t.numberOfUnconfirmedTableValues()>0?5:-1),v(7),Le(` `,B(11,3,`VS_EXTRACTION_RESULTS_CONTINUE_AND_SAVE_BUTTON`),` `),v(3),Le(` `,B(14,5,`VS_EXTRACTION_RESULTS_NO_CONTINUE_BUTTON`),` `)}}function es(e,o){if(e&1&&(y$1(0,`div`,4),W(1,Ya,6,4,`div`,17)(2,is,15,7,`div`,18),w$1()),e&2){let t=E();v(),K(t.isInDecidingMode()?2:1)}}function ns(e,o){e&1&&Ee(0,`ui-du-vs-readonly-footer`,32)}function as(e,o){if(e&1&&W(0,ns,1,0,`ui-du-vs-readonly-footer`,32),e&2){let t=E();K(t.shouldHideReadonlyModeIndicator()?-1:0)}}var Or=(()=>{class e extends $v{_stateService=m(vD);_injector=m(Pe);groupingFieldsService=m(Ii);_fieldsContainer=di$1(`fieldsContainer`);_ignoreConfidence=this._featureFlagsService.enabledAsSignal(`fe-vs-ignore-confidence`);isConfidenceAllowed=M(()=>!this._ignoreConfidence());confidenceThresholdValue=M(()=>this._stateService.confidenceThreshold());documentTypeField=M(()=>{let t=this._extractionManagerService.selectedDocumentTypeId();return!t||this.shouldHideDocumentTypeField()?null:this._extractionManagerService.getById(t)});invalidGroupExpanded=ae(!0);validGroupExpanded=ae(!1);invalidFieldsTooltip=M(()=>this.groupingFieldsService.effectiveConfidenceThreshold()>0?`VS_EXTRACTION_RESULTS_INVALID_FIELDS_GROUP_TOOLTIP`:`VS_EXTRACTION_RESULTS_WITH_INVALID_RULES_FIELDS_GROUP_TOOLTIP`);validFieldsTooltip=M(()=>this.groupingFieldsService.effectiveConfidenceThreshold()>0?`VS_EXTRACTION_RESULTS_VALID_FIELDS_WITH_CONFIDENCE_GROUP_TOOLTIP`:`VS_EXTRACTION_RESULTS_VALID_FIELDS_GROUP_TOOLTIP`);_selectedFieldGroup=M(()=>this.groupingFieldsService.groupOf(this._selectedTopLevelFieldId()));_selectedTopLevelFieldId=M(()=>{let t=this._extractionManagerService.selectedValueId();if(!t)return null;let i=this._extractionManagerService.selectedDocumentTypeId();if(!i)return null;let n=t;for(let a=0;a<10;a++){let c=this._extractionManagerService.getById(n);if(!c)return null;if(c.parentId===i)return n;if(n=c.parentId,!n)return null}return null});constructor(){super(),St(()=>{if(this._stateService.confidenceThresholdSeeded)return;let t=this._configurationManagerService.customizationsStatus().loaded,i=this._configurationManagerService.globalCustomizations(),n=this.isConfidenceAllowed();t&&Je$1(()=>{if(!n)return;let a=i.fieldsValidationConfidence;if(a==null||a<=0)return;this._stateService.confidenceThresholdSeeded=!0;let c=Math.min(1,Math.max(0,a/100));this._stateService.confidenceThreshold.set(c)})}),St(()=>{let t=this._selectedFieldGroup();t===`invalid`?this.invalidGroupExpanded.set(!0):t===`valid`&&this.validGroupExpanded.set(!0)}),St(t=>{let i=this._selectedTopLevelFieldId();this._selectedFieldGroup(),i&&Je$1(()=>{let n=xn$1(()=>this.scrollFieldIntoView(i),{injector:this._injector});t(()=>n.destroy())})})}scrollFieldIntoView(t){this._fieldsContainer()?.nativeElement?.querySelector(`[data-field-id="${t}"]`)?.scrollIntoView({block:`nearest`,inline:`nearest`})}onConfidenceThresholdChange(t){this._stateService.confidenceThreshold.set(t)}onSave(){this._extractionManagerService.removeEmptyTableRows(),super.onSave()}onSubmit(){this._extractionManagerService.removeEmptyTableRows(),super.onSubmit()}_navigationOrderedFieldValues(){let t=this.documentTypeField();return[...t?[t]:[],...this.groupingFieldsService.invalidFields(),...this.groupingFieldsService.validFields()]}static ɵfac=function(i){return new(i||e)};static ɵcmp=Z({type:e,selectors:[[`ui-du-vs-classic-fields-form`]],viewQuery:function(i,n){i&1&&Gi(n._fieldsContainer,Ea,5),i&2&&Wi()},features:[_t([Ii]),Dt],decls:8,vars:3,consts:[[`fieldsContainer`,``],[`automation-id`,`fields-container`,`data-testid`,`fields-container`,1,`ui-fields-form`,3,`submit`],[`automation-id`,`confidence-filtering-container`,`data-testid`,`confidence-filtering-container`,1,`confidence-container`],[1,`fields`],[1,`footer`],[3,`valueChange`,`tooltip`,`value`],[`data-testid`,`doc-type-field`,1,`document-type-field`,3,`field`,`readonly`],[`multi`,`true`],[`hideToggle`,``,`data-testid`,`invalid-fields-group`,1,`fields-group-panel`,3,`opened`,`closed`,`expanded`],[`data-testid`,`invalid-fields-panel-header`,3,`matTooltip`],[1,`group-panel-title`],[3,`expanded`],[`matExpansionPanelContent`,``],[`hideToggle`,``,`data-testid`,`valid-fields-group`,1,`fields-group-panel`,3,`opened`,`closed`,`expanded`],[`data-testid`,`valid-fields-panel-header`,3,`matTooltip`],[3,`field`,`readonly`],[3,`document-type-field`,`field`,`readonly`],[1,`buttons`],[`data-testid`,`decide-unconfirmed-fields`,1,`decide-unconfirmed-fields`],[`mat-button`,``,`data-testid`,`btn-discard-changes`,1,`discard`,`btn-small`,3,`matTooltip`,`disabled`],[1,`save-buttons`],[`ui-progress-button`,``,`mat-stroked-button`,``,`color`,`secondary`,`data-testid`,`save-as-draft-button`,1,`save-as-draft`,`btn-small`,3,`matTooltip`,`disabled`,`progressButtonLoading`],[`mat-flat-button`,``,`data-testid`,`report-exception-button`,`color`,`warn`,1,`report`,`btn-small`,3,`matTooltip`,`disabled`],[`mat-button`,``,`data-testid`,`btn-discard-changes`,1,`discard`,`btn-small`,3,`click`,`matTooltip`,`disabled`],[`ui-progress-button`,``,`mat-stroked-button`,``,`color`,`secondary`,`data-testid`,`save-as-draft-button`,1,`save-as-draft`,`btn-small`,3,`click`,`matTooltip`,`disabled`,`progressButtonLoading`],[`translate`,``],[`ui-progress-button`,``,`mat-flat-button`,``,`color`,`primary`,`data-testid`,`save-button`,`type`,`button`,1,`save`,`btn-small`,3,`click`,`matTooltip`,`disabled`,`progressButtonLoading`],[`mat-flat-button`,``,`data-testid`,`report-exception-button`,`color`,`warn`,1,`report`,`btn-small`,3,`click`,`matTooltip`,`disabled`],[`data-testid`,`decide-message`,1,`decide-message`],[1,`decide-buttons`],[`mat-flat-button`,``,`color`,`primary`,`data-testid`,`continue-and-save`,1,`btn-small`,3,`click`],[`mat-flat-button`,``,`color`,`warn`,`data-testid`,`cancel-save`,1,`btn-small`,3,`click`],[1,`classic`]],template:function(i,n){i&1&&(y$1(0,`form`,1),G(`submit`,function(c){return c.preventDefault()}),W(1,Aa,4,4,`div`,2),y$1(2,`div`,3,0),W(4,Ba,20,25)(5,Ha,2,0),w$1(),W(6,es,3,1,`div`,4)(7,as,1,1),w$1()),i&2&&(v(),K(n.isConfidenceAllowed()?1:-1),v(3),K(n.groupingFieldsService.isGroupingActive()?4:5),v(2),K(n.readonly()?7:6))},dependencies:[Ln$1,Ci$1,_r,rm,Ht$1,gn$1,mr$1,El,Io,Si$1,Ud,AS,NS,Re,en,Ci,rn,Xa$1,lt,c5],styles:[`[_nghost-%COMP%]{height:100%}.ui-fields-form[_ngcontent-%COMP%]{height:100%;display:flex;flex-direction:column}.ui-fields-form[_ngcontent-%COMP%]   .confidence-container[_ngcontent-%COMP%]{display:flex;justify-content:space-between;padding-top:var(--%NS%apollo-pad-m);padding-bottom:var(--%NS%apollo-pad-m);white-space:nowrap;flex-wrap:wrap}.ui-fields-form[_ngcontent-%COMP%]   .confidence-container[_ngcontent-%COMP%]   ui-threshold-picker[_ngcontent-%COMP%]{margin-left:15px}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]{flex-grow:1;overflow-y:auto;background-color:var(--%NS%color-background-secondary);display:flex;flex-direction:column;gap:4px;scrollbar-gutter:stable}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]   .document-type-field[_ngcontent-%COMP%]{margin-bottom:12px}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]   .ui-alert-bar[_ngcontent-%COMP%]{margin:4px 4px 4px 8px}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]   .fields-group-panel[_ngcontent-%COMP%]{border-radius:0!important;box-shadow:none!important;border-top:1px solid var(--%NS%color-border)}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]   .fields-group-panel[_ngcontent-%COMP%]     .mat-expansion-panel-header{height:48px;background-color:var(--%NS%color-background-selected)!important;color:var(--%NS%color-foreground);font-weight:500;padding:0 16px}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]   .fields-group-panel[_ngcontent-%COMP%]     .mat-expansion-panel-header:hover{background-color:var(--%NS%color-background-hover)!important}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]   .fields-group-panel[_ngcontent-%COMP%]     .mat-expansion-panel-header .mat-expansion-panel-header-title{color:var(--%NS%color-foreground);margin-right:0}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]   .fields-group-panel[_ngcontent-%COMP%]     .mat-expansion-panel-body{padding:0}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]   .fields-group-panel[_ngcontent-%COMP%]     .mat-expansion-panel-content{font-size:inherit}.ui-fields-form[_ngcontent-%COMP%]   .fields[_ngcontent-%COMP%]   .fields-group-panel[_ngcontent-%COMP%]   .group-panel-title[_ngcontent-%COMP%]{display:flex;justify-content:center;align-items:center;width:100%}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]{display:flex;align-items:center;flex-wrap:wrap;border-top-width:1.2px;border-top-style:solid;border-top-color:var(--%NS%color-border);padding:10px 20px;color:var(--%NS%color-foreground)}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .ui-select[_ngcontent-%COMP%]   .mat-mdc-form-field[_ngcontent-%COMP%]{font-size:var(--%NS%apollo-font-m-size);max-width:85px}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .mat-icon[_ngcontent-%COMP%]{color:var(--%NS%color-foreground-secondary)}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .buttons[_ngcontent-%COMP%]{display:flex;flex-grow:1;justify-content:flex-end;gap:10px;align-items:center}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .buttons[_ngcontent-%COMP%]   .report[_ngcontent-%COMP%]{min-width:37px}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .buttons[_ngcontent-%COMP%]   .save-buttons[_ngcontent-%COMP%]{display:flex;gap:10px}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .buttons[_ngcontent-%COMP%]   .save-buttons[_ngcontent-%COMP%]   .save[_ngcontent-%COMP%], .ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .buttons[_ngcontent-%COMP%]   .save-buttons[_ngcontent-%COMP%]   .save-as-draft[_ngcontent-%COMP%]{min-width:95px}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .decide-unconfirmed-fields[_ngcontent-%COMP%]{display:flex;flex-wrap:nowrap;width:100%}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .decide-unconfirmed-fields[_ngcontent-%COMP%]   .decide-message[_ngcontent-%COMP%]{display:flex;flex-direction:column;flex-grow:1;align-items:flex-end;margin-right:20px;text-align:right;color:var(--%NS%color-foreground)}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .decide-unconfirmed-fields[_ngcontent-%COMP%]   .decide-message[_ngcontent-%COMP%] > span[_ngcontent-%COMP%]:first-child{font-size:var(--%NS%apollo-font-xs-size)}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .decide-unconfirmed-fields[_ngcontent-%COMP%]   .decide-message[_ngcontent-%COMP%] > span[_ngcontent-%COMP%]:nth-child(2){font-size:var(--%NS%apollo-font-s-size)}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .decide-unconfirmed-fields[_ngcontent-%COMP%]   .decide-buttons[_ngcontent-%COMP%]{display:flex;justify-content:flex-end;align-items:center}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .decide-unconfirmed-fields[_ngcontent-%COMP%]   .decide-buttons[_ngcontent-%COMP%]   .mat-icon[_ngcontent-%COMP%]{color:inherit}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .decide-unconfirmed-fields[_ngcontent-%COMP%]   .decide-buttons[_ngcontent-%COMP%]   .mat-mdc-unelevated-button[_ngcontent-%COMP%]:nth-child(2){margin-left:10px}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .discard[_ngcontent-%COMP%]{color:var(--%NS%color-foreground)}.ui-fields-form[_ngcontent-%COMP%]   .footer[_ngcontent-%COMP%]   .discard[disabled][_ngcontent-%COMP%]{color:var(--%NS%color-foreground-disable)}`]})}return e})();export{Or as VsClassicFieldsFormComponent};