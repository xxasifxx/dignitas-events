import json, base64, copy, urllib.parse as U
def b64(o): return base64.urlsafe_b64encode(json.dumps(o,separators=(',',':'),ensure_ascii=False).encode()).decode().rstrip('=')
def tok(prefix,plan): return prefix+b64(plan)
V="psc-2026.11.1"; OLD="psc-2026.10.1"
COND={"cond-indicative":"Indicative only. Not an availability confirmation and not an accepted booking.",
 "cond-managed-confirm":"Studio assignment and final price are confirmed by the Managed Desk.",
 "cond-managed-terms":"Managed route proceeds under the Managed Desk's defined scope and terms.",
 "cond-independent-confirm":"Studio assignment and final price are confirmed directly with the studio.",
 "cond-independent-terms":"Independent route is arranged directly with the studio; Dignitas is not the production contractor.",
 "cond-platinum-availability":"Studio leadership attendance availability is unconfirmed."}
MANAGED=["cond-indicative","cond-managed-confirm","cond-managed-terms"]
INDEP=["cond-indicative","cond-independent-confirm","cond-independent-terms"]
ALLFN=["FN-DHOLKI","FN-MAYUN","FN-MEHNDI","FN-NIKAH","FN-BARAT","FN-RUKHSATI","FN-WALIMA","FN-CORPORATE","FN-OTHER"]
def catalogue(ver, old=False):
  opts=[{"optionId":"platinum-leader-attendance","label":"Platinum — leadership attendance","billingUnit":"per-day","quantityBasis":"attendanceDays",
     "priceByStudioTier":{"budget":20000,"standard":50000,"cinematic":200000},"basis":"prog-fee","priceGrade":"approved-indicative",
     "source":"Owner instruction 2026-10-30","requiresConditionIds":["cond-platinum-availability"],"allowedConstraints":["womenOnlyCrew"]},
    {"optionId":"second-photographer","label":"Second photographer","billingUnit":"per-day","status":"quotation-required","reason":"no-priced-rule-on-file","allowedConstraints":["womenOnlyCrew"]},
    {"optionId":"commercial-drone","label":"Commercial drone coverage","billingUnit":"per-day","status":"quotation-required","reason":"no-priced-rule-on-file","constraints":{"requires":"licensed-operator"},"allowedConstraints":[]}]
  if old: opts.append({"optionId":"aerial-video","label":"Aerial video (legacy)","billingUnit":"per-day","status":"quotation-required","reason":"no-priced-rule-on-file","allowedConstraints":[]})
  return {"catalogueVersion":ver,"fixtureOnly":True,"currency":"PKR",
   "supersededBy": (V if old else None),
   "functionRegistry":[{"fnId":f,"label":f[3:].capitalize().replace("Barat","Baraat")} for f in ALLFN],
   "providers":[
    {"providerId":"meraas-film-house","displayName":"Meraas Film House","homeCity":"Lahore","citiesServed":["Lahore"],"womenOnlyCrew":True,
     "studioTier":{"tier":"standard","evidence":{"kind":"fixture-only","ref":"FIX-TIER-MERAAS-001","approved":False,"note":"Invented review evidence. Not a recorded studio tier."}}},
    {"providerId":"noor-studio","displayName":"Noor Studio","homeCity":"Lahore","citiesServed":["Lahore"],"womenOnlyCrew":False,"studioTier":None}],
   "packageSpecs":[{"specId":"REC-STANDARD-SILVER","packageTier":"standard","band":"silver","coverage":{"functions":ALLFN},
     "inclusions":[{"refId":"printed-album","label":"Printed album (per package)"}],
     "benchmarks":{"oneDay":{"map":79000,"msrp":98000},"threeDay":{"map":198000,"msrp":245000},"status":"benchmark"}}],
   "studioOfferings":[],"options":opts,
   "channels":{"managed":{"label":"Managed Desk","conditionIds":MANAGED},"independent":{"label":"Sovereign Directory","conditionIds":INDEP}},
   "conditions":[{"conditionId":k,"text":v} for k,v in COND.items()],
   "withdrawn":([] if old else [{"refId":"aerial-video","withdrawnVersion":V,"reconfirmNote":"Aerial video is no longer offered. Choose drone coverage or remove it."}])}
CATS={V:catalogue(V),OLD:catalogue(OLD,True)}
MAP={"mehndi":"FN-MEHNDI","baraat":"FN-BARAT","walima":"FN-WALIMA","nikah":"FN-NIKAH","corporate":"FN-CORPORATE","other":"FN-OTHER"}
def fn(id,code,label,date,tent,venue,space,guests,portions=[]):
  f={"id":id,"typeCode":code,"label":label,"date":date,"dateTentative":tent,"venueId":venue}
  if space: f["spaceId"]=space
  f.update({"guests":guests,"portions":portions,"selections":[]}); return f
PLAN={"v":2,"context":{"occasion":"wedding","city":"Lahore"},"functions":[
 fn("f-saghi","SAGGHI","Saghi night","2026-12-17",True,"residence",None,80),
 fn("f-mehndi","mehndi","Mehndi","2026-12-18",True,"shahdin","lawn",350),
 fn("f-nikah","nikah","Nikah","2026-12-19",False,"shahdin","lobby",150),
 fn("f-baraat","baraat","Baraat — Dadyal function","2026-12-19",False,"shahdin","hall",500,
   [{"id":"f-baraat-p1","label":"Main hall","womenOnly":False},{"id":"f-baraat-p2","label":"Family block","womenOnly":True}]),
 fn("f-walima","walima","Walima","2026-12-20",False,"shahdin","hall",350)],
 "shared":[],"ext":{"decorTheme":"marigold"}}
FNS={f["id"]:f for f in PLAN["functions"]}
VENUE={"shahdin":"Shahdin Hall","residence":"Residence"}
def ctx_for(plan, token, active, selection=None):
  return {"v":2,"planToken":token,"activeFunction":active,"returnHost":"dignitas-events.com","planRef":"8f3k2",
   "context":plan["context"],
   "functions":[{"instanceId":f["id"],"fnTypeId":MAP.get(f["typeCode"],f["typeCode"]),"mapped":f["typeCode"] in MAP,"label":f["label"],
     "date":f["date"],"dateTentative":f["dateTentative"],"venue":VENUE[f["venueId"]],"city":"Lahore","guests":f["guests"],
     "portions":[{"portionId":p["id"],"label":p["label"],"womenOnly":p["womenOnly"]} for p in f["portions"]]} for f in plan["functions"]],
   "selection":selection}
def days(ids): return len({FNS[i]["date"] for i in ids})
def pkg(ids): return {"lineId":"ln-package","kind":"package","refId":"REC-STANDARD-SILVER","fnInstanceIds":ids,"billingUnit":"per-event","status":"reference"}
def plat(ids,tier=50000,amount=None,qty=None,priced=True,constraints=None):
  q=days(ids) if qty is None else qty
  l={"lineId":"ln-platinum","kind":"option","refId":"platinum-leader-attendance","fnInstanceIds":ids,"billingUnit":"per-day","quantityBasis":"attendanceDays"}
  if priced: l.update({"quantity":q,"perUnit":tier,"amount":(q*tier if amount is None else amount),"status":"priced"})
  else: l.update({"status":"quotation-required","reason":"studio-tier-not-recorded"})
  if constraints: l["constraints"]=constraints
  return l
def qline(lid,ref,ids,extra=None):
  l={"lineId":lid,"kind":"option","refId":ref,"fnInstanceIds":ids,"billingUnit":"per-day","status":"quotation-required","reason":"no-priced-rule-on-file"}
  if extra: l.update(extra)
  return l
ALBUM={"lineId":"ln-album","kind":"included","refId":"printed-album","status":"included"}
def ph(lines,channel="managed",provider="meraas-film-house",ver=V,req=None,ext=None,platinum=True):
  conds=(MANAGED if channel=="managed" else INDEP)+(["cond-platinum-availability"] if platinum else [])
  return {"v":2,"planRef":"8f3k2","catalogueVersion":ver,"providerId":provider,"assignmentStatus":"requested-not-confirmed","channel":channel,
   "packageSpecId":"REC-STANDARD-SILVER","lines":lines,"requirements":req or [],"conditionIds":conds,"ext":ext or {},"simulatedSync":True}
def merge(plan, p, reconfirm=None):
  m=copy.deepcopy(plan); slot={k:v for k,v in p.items() if k not in("v","planRef","channel")}
  slot={"channel":{"managed":"desk","independent":"self-serve"}[p["channel"]],**slot}
  if reconfirm: slot["reconfirm"]=reconfirm
  covers=sorted({i for l in p["lines"] for i in l.get("fnInstanceIds",[])},key=[f["id"] for f in plan["functions"]].index)
  m["shared"]=[s for s in m["shared"] if s["categoryId"]!="photography"]+[{"id":"sh-photography","categoryId":"photography","covers":covers,"photography":slot}]
  return m
def est(p,reconfirm=None):
  rc=set((reconfirm or {}).get("lineIds",[]))
  priced=[l for l in p["lines"] if l["status"]=="priced" and l["lineId"] not in rc]
  unpriced=[l["lineId"] for l in p["lines"] if l["status"] in("reference","quotation-required") or l["lineId"] in rc]
  return {"pricedSubtotal":sum(l["amount"] for l in priced),"complete":not unpriced,"unpricedLineIds":unpriced,
   "reconfirmLineIds":sorted(rc),"label":"Approved indicative pricing — partial" if unpriced else "Approved indicative pricing"}
P_TOKEN=tok("p2.",PLAN); ACTIVE="f-baraat"
def urls(token,ctx,p):
  return {"outboundUrl":"https://photo-studio.online/match?ctx="+b64(ctx),
   "returnUrl":f"https://dignitas-events.com/plan?p={token}&f={ACTIVE}&ph={b64(p)}"}
def case(id,title,p,notes,base=PLAN,base_token=P_TOKEN,selection=None,reconfirm=None):
  c=ctx_for(base,base_token,ACTIVE,selection); m=merge(base,p,reconfirm); mt=tok("p2.",m)
  return {"id":id,"title":title,"notes":notes,"sourcePlanToken":base_token,"outboundCtx":c,"returnPayload":p,**urls(base_token,c,p),
   "expected":{"result":"merged","mergedPlan":m,"mergedPlanToken":mt,"canonicalUrlAfterReplaceState":f"https://dignitas-events.com/plan?p={mt}&f={ACTIVE}",
     "photographyEstimate":est(p,reconfirm),"overallComplete":False}}
cases=[]
c1=ph([pkg(["f-mehndi","f-baraat","f-walima"]),plat(["f-baraat"]),ALBUM])
cases.append(case("one-day-standard-platinum","Platinum on one Standard studio attendance day (Rs 50,000); package is reference only",c1,
 ["Quantity 1: Platinum is specified for f-baraat only (2026-12-19).","Tier comes from the provider's fixture-only evidence, not from the package band.","The reference package keeps the estimate incomplete (AF-13)."]))
c2=ph([pkg(["f-mehndi","f-baraat","f-walima"]),plat(["f-mehndi","f-baraat","f-walima"]),qline("ln-2nd","second-photographer",["f-baraat","f-walima"]),
 qline("ln-drone","commercial-drone",["f-baraat"],{"constraints":{"requires":"licensed-operator"}}),ALBUM])
cases.append(case("multi-day-platinum","Platinum on three attendance days (3 × Rs 50,000); quotation lines stay valid",c2,
 ["Three distinct dates 2026-12-18, 19, 20 → quantity 3.","Quotation-required lines are legitimate and merge (AF-6)."]))
c3=ph([pkg(["f-nikah","f-baraat"]),plat(["f-nikah","f-baraat"]),ALBUM])
cases.append(case("same-date-platinum","Nikah and Baraat on one date are one attendance day",c3,["Both functions are on 2026-12-19 → quantity 1, Rs 50,000."]))
c4=ph([pkg(["f-baraat"]),plat(["f-baraat"],priced=False),ALBUM],provider="noor-studio")
cases.append(case("tier-not-recorded","Studio without tier evidence: Platinum is quotation-required",c4,["noor-studio has studioTier null; the fee schedule is not applied."]))
c5=ph([pkg(["f-mehndi","f-baraat","f-walima"]),plat(["f-baraat"]),ALBUM],channel="independent")
cases.append(case("independent-channel","Sovereign Directory selection keeps independent conditions",c5,["Stored internally as self-serve. No Managed Desk wording (AF-7)."]))
REQ=[{"requirementId":"rq-1","kind":"women-only-crew","lineId":"ln-platinum","fnInstanceId":"f-baraat","portionId":"f-baraat-p2"}]
r1=ph([pkg(["f-saghi","f-baraat","f-walima"]),plat(["f-baraat"],constraints={"womenOnlyCrew":True}),ALBUM],req=REQ,ext={"albumCoverStyle":"linen"})
pc1=case("preservation-round-1","Custom label, unfamiliar type, portion requirement and ext survive the first return",r1,
 ["f-baraat keeps label 'Baraat — Dadyal function'; f-saghi keeps typeCode SAGGHI (unmapped).","The women-only-crew requirement applies to portion f-baraat-p2 only, not the whole line."])
cases.append(pc1)
m1=pc1["expected"]["mergedPlan"]; m1t=pc1["expected"]["mergedPlanToken"]
sel={k:v for k,v in r1.items()}  # events reconstructs the accepted ph from its stored slot
r2=ph([pkg(["f-saghi","f-baraat","f-walima"]),plat(["f-saghi","f-baraat"],constraints={"womenOnlyCrew":True}),ALBUM],req=REQ,ext={"albumCoverStyle":"linen"})
pc2=case("preservation-round-2","Second editing round from the regenerated p2 token: Platinum extended to f-saghi",r2,
 ["Re-opened ctx comes from the merged p2 token and re-supplies labels, SAGGHI and portions.","Dates 2026-12-17 and 2026-12-19 → quantity 2, Rs 100,000.","Only the photography slot changes."],
 base=m1,base_token=m1t,selection=sel)
cases.append(pc2)
# reconfirm
s1=ph([pkg(["f-baraat"]),plat(["f-baraat"]),ALBUM],ver=OLD)
cases.append(case("stale-catalogue","Return pinned to a trusted but superseded catalogue",s1,["Merges with reconfirm; priced lines excluded until re-opened against psc-2026.11.1 (AF-11)."],
 reconfirm={"reason":"catalogue-superseded","catalogueVersion":OLD,"current":V,"lineIds":["ln-platinum"]}))
s2=ph([pkg(["f-baraat"]),plat(["f-baraat"]),qline("ln-aerial","aerial-video",["f-baraat"]),ALBUM],ver=OLD)
cases.append(case("withdrawn-offering","Superseded return containing an offering withdrawn in the current catalogue",s2,["ln-aerial shows the tombstone note; no swap, no silent continuation (AF-9)."],
 reconfirm={"reason":"catalogue-superseded","catalogueVersion":OLD,"current":V,"lineIds":["ln-platinum","ln-aerial"],"withdrawn":[{"lineId":"ln-aerial","refId":"aerial-video"}]}))
# invalid returns: existing plan already holds the one-day selection
HELD=cases[0]["expected"]["mergedPlan"]; HELD_T=cases[0]["expected"]["mergedPlanToken"]
def bad(id,why,p=None,raw=None,token=HELD_T):
  pp=raw if raw is not None else b64(p)
  return {"id":id,"rule":why,"sourcePlanToken":HELD_T,
   "returnUrl":f"https://dignitas-events.com/plan?p={token}&f={ACTIVE}&ph={pp}",
   **({"returnPayload":p} if p is not None else {}),
   "expected":{"result":"plan-not-loaded" if token!=HELD_T else "rejected","planAfter":(None if token!=HELD_T else HELD),
     "planTokenAfter":(None if token!=HELD_T else HELD_T),"noticeShown":True,"partialMerge":False}}
def d(f):
  p=copy.deepcopy(c2); f(p); return p
inv=[
 bad("tampered-amount","Declared amount ≠ quantity × catalogue fee",d(lambda p:p["lines"][1].update(amount=99999))),
 bad("wrong-quantity","Quantity ≠ distinct attendance days of covered functions",d(lambda p:p["lines"][1].update(quantity=2,amount=100000))),
 bad("forged-tier-price","perUnit does not match the provider's evidenced tier",d(lambda p:p["lines"][1].update(perUnit=20000,amount=60000))),
 bad("priced-without-tier","Priced Platinum for a provider with no tier evidence",d(lambda p:p.update(providerId="noor-studio"))),
 bad("unknown-option","refId not in the pinned catalogue and not tombstoned",d(lambda p:p["lines"].append(qline("ln-x","mystery-extra",["f-baraat"])))),
 bad("forged-inclusion","Included line not in the package's catalogue inclusions",d(lambda p:p["lines"].append({"lineId":"ln-reel","kind":"included","refId":"drone-reel","status":"included"}))),
 bad("reference-with-amount","Reference line carrying an amount",d(lambda p:p["lines"][0].update(amount=198000))),
 bad("unknown-instance","fnInstanceId absent from the plan",d(lambda p:p["lines"][2]["fnInstanceIds"].append("f-sangeet"))),
 bad("unknown-portion","Requirement names a portion absent from the plan",d(lambda p:p.update(requirements=[{"requirementId":"rq-1","kind":"women-only-crew","lineId":"ln-platinum","fnInstanceId":"f-baraat","portionId":"f-baraat-p9"}]))),
 bad("constraint-not-allowed","Constraint the option does not permit",d(lambda p:p["lines"][3].update(constraints={"requires":"licensed-operator","womenOnlyCrew":True}))),
 bad("duplicate-line","Two lines share a lineId",d(lambda p:p["lines"].append(copy.deepcopy(p["lines"][2])))),
 bad("contact-key","Forbidden contact key at top level (AF-8)",d(lambda p:p.update(customerPhone="+923001234567"))),
 bad("contact-in-ext","Contact-shaped key inside ext",d(lambda p:p["ext"].update(whatsappNumber="03001234567"))),
 bad("contact-value-in-ext","Phone-shaped value inside ext",d(lambda p:p["ext"].update(note="call 03001234567"))),
 bad("untrusted-version","catalogueVersion not in the trusted set",d(lambda p:p.update(catalogueVersion="psc-2099.1.1"))),
 bad("catalogue-url-supplied","catalogueUrl is not a wire field; sources come from configuration",d(lambda p:p.update(catalogueUrl="https://evil.example/catalogue.json"))),
 bad("carried-total","Totals are derived, never carried",d(lambda p:p.update(pricedSubtotal=150000))),
 bad("wrong-conditions","Independent channel with Managed Desk conditions",d(lambda p:p.update(channel="independent"))),
 bad("missing-platinum-condition","Platinum selected without the availability condition",d(lambda p:p["conditionIds"].remove("cond-platinum-availability"))),
 bad("malformed-ph","ph is not valid base64url JSON",raw="eyJ2Ijoy"),
 bad("invalid-plan-token","p damaged in transit: plan cannot load and ph is not applied",c2,token=HELD_T[:-12]),
]
# legacy p1
P1PLAN={"context":{"occasion":"wedding","city":"Lahore"},"functions":[{"id":"f-baraat","kind":"baraat","date":"2026-12-19","venueId":"shahdin","spaceId":"hall","guests":500,"selections":[]}],"shared":[]}
legacy={"p1Token":tok("p1.",P1PLAN),"p1Plan":P1PLAN,"upgradedPlan":{"v":2,"context":P1PLAN["context"],"functions":[fn("f-baraat","baraat","Baraat","2026-12-19",False,"shahdin","hall",500)],"shared":[],"ext":{}},
 "rule":"p1 links keep opening. Missing fields take defaults: label from the registry default for the kind, typeCode = kind, dateTentative false, portions [], ext {}. The next save emits p2."}
out={"fixtureSet":"photography-events","contractVersion":"2.3.0-review","status":"joint review — not yet validated by both builders","illustrative":True,
 "notice":"All providers, tiers, evidence references and amounts other than the owner-established Platinum fee schedule are invented review data.",
 "eventTypeMapping":[{"eventsKind":k,"fnTypeId":v} for k,v in MAP.items()]+[{"eventsKind":"(any other typeCode)","fnTypeId":"verbatim, mapped: false"}],
 "trustedCatalogueVersions":{"current":V,"superseded":[OLD]},"catalogues":CATS,"sourcePlan":PLAN,"sourcePlanToken":P_TOKEN,"activeFunction":ACTIVE,
 "legacy":legacy,"cases":cases,"invalidReturns":inv}
json.dump(out,open("/dev-server/docs/integration/photography-events-fixtures.json","w"),ensure_ascii=False,indent=1)
print(len(cases),len(inv), [ (c["id"],c["expected"]["photographyEstimate"]["pricedSubtotal"]) for c in cases])
