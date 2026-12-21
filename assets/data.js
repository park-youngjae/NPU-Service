/*
 * PAPER TRANSCRIPTION ONLY — not the 16 original supplementary CSVs.
 * Sources: SUSCOM revision 7 main article (Tables 2, 4, 5, 6),
 * supplementary paper (Tables S2, S3, S22). 6 December 2026.
 * This file records ONLY reported manuscript data and exhaustive categorical
 * outcomes derivable from Tables S2/S3; no missing numerical cells filled.
 */
window.NPU_DATA = (() => {
  'use strict';
  const qValues = [160, 181, 219];
  const farValues = [0.60, 0.70, 0.80, 0.90, 0.95];
  const podValues = [0.05, 0.10, 0.20];
  const capacityFloors = [54, 60, 100, 120, 149];
  const configs = [
    {model:'Large',backend:'TorchScript FP32',device:'GPU',energy:10.805056,sd:0.044046,ms:42.085},
    {model:'Large',backend:'TorchScript FP16',device:'GPU',energy:5.443899,sd:0.004627,ms:21.268},
    {model:'Large',backend:'TensorRT FP32',device:'GPU',energy:8.199170,sd:0.017879,ms:31.739},
    {model:'Large',backend:'TensorRT FP16',device:'GPU',energy:3.384203,sd:0.008780,ms:13.103,throughput:76.32},
    {model:'Large',backend:'NPU compiled',device:'NPU',energy:1.047134,sd:0.004605,ms:18.400,throughput:54.35},
    {model:'Compact',backend:'TorchScript FP32',device:'GPU',energy:4.506538,sd:0.014118,ms:17.531},
    {model:'Compact',backend:'TorchScript FP16',device:'GPU',energy:2.673022,sd:0.009404,ms:10.423},
    {model:'Compact',backend:'TensorRT FP32',device:'GPU',energy:3.189448,sd:0.007258,ms:12.341},
    {model:'Compact',backend:'TensorRT FP16',device:'GPU',energy:1.729118,sd:0.005316,ms:6.722,throughput:148.76},
    {model:'Compact',backend:'NPU compiled',device:'NPU',energy:0.483234,sd:0.001279,ms:9.628,throughput:103.86}
  ];
  // Exhaustive listing of ALL 14 All-policies feasible scenario cells.
  // raw = Raw-only model: 'C' Compact, 'L' Large, null infeasible.
  // all = All-policies model, policy is the selected policy.
  const feasibleAll = [
    {q:160,far:0.70,pod:0.05,raw:'C',all:'C',policy:'Raw'},
    {q:160,far:0.80,pod:0.05,raw:'C',all:'C',policy:'G'},
    {q:160,far:0.80,pod:0.10,raw:'L',all:'C',policy:'G'},
    {q:160,far:0.90,pod:0.05,raw:'C',all:'C',policy:'GL'},
    {q:160,far:0.90,pod:0.10,raw:'L',all:'C',policy:'GL'},
    {q:160,far:0.90,pod:0.20,raw:null,all:'C',policy:'GL'},
    {q:160,far:0.95,pod:0.05,raw:'C',all:'C',policy:'GL'},
    {q:160,far:0.95,pod:0.10,raw:'L',all:'C',policy:'GL'},
    {q:160,far:0.95,pod:0.20,raw:null,all:'C',policy:'GL'},
    {q:181,far:0.80,pod:0.05,raw:'L',all:'L',policy:'Raw'},
    {q:181,far:0.90,pod:0.05,raw:'L',all:'C',policy:'GL'},
    {q:181,far:0.90,pod:0.10,raw:null,all:'C',policy:'GL'},
    {q:181,far:0.95,pod:0.05,raw:'L',all:'C',policy:'GL'},
    {q:181,far:0.95,pod:0.10,raw:null,all:'C',policy:'GL'}
  ];
  // NPU Compact Validation pooled late POD/FAR, main Table 5.
  const compactVal = {
    '160|Raw': {pod:0.078694,far:0.692339},
    '160|G': {pod:0.182300,far:0.778052},
    '160|GL': {pod:0.262623,far:0.824039},
    '181|Raw': {pod:0.019798,far:0.732773},
    '181|G': {pod:0.107408,far:0.812269},
    '181|GL': {pod:0.183772,far:0.862463}
  };
  // GPU TensorRT FP16 Test pooled late (Supplement Table S22).
  // These may not be substituted for NPU Test values.
  const gpuTest = {
    'Large|181|Raw': {pod:0.056548,far:0.735759},
    'Compact|160|Raw': {pod:0.082766,far:0.645285},
    'Compact|160|G': {pod:0.168946,far:0.761478},
    'Compact|160|GL': {pod:0.221823,far:0.808325},
    'Compact|181|GL': {pod:0.173877,far:0.849441}
  };
  const capacityAggregate = [
    {floor:54,npuC:13,npuL:1,trtC:0,trtL:0,infeasible:31,testPass:'14/14'},
    {floor:60,npuC:13,npuL:0,trtC:0,trtL:1,infeasible:31,testPass:'14/14'},
    {floor:100,npuC:13,npuL:0,trtC:0,trtL:0,infeasible:32,testPass:'13/13'},
    {floor:120,npuC:0,npuL:0,trtC:13,trtL:0,infeasible:32,testPass:'13/13'},
    {floor:149,npuC:0,npuL:0,trtC:0,trtL:0,infeasible:45,testPass:'—'}
  ];
  const caseIds = {0:'R19010201527419',2:'R19010201527432',4:'R19010201527434'};
  const key = (q,far,pod) => [Number(q),Number(far).toFixed(2),Number(pod).toFixed(2)].join('|');
  const scenarioMap = new Map(feasibleAll.map(r=>[key(r.q,r.far,r.pod),r]));
  function getScenario(q,far,pod){
    if(!qValues.includes(Number(q))||!farValues.includes(Number(far))||!podValues.includes(Number(pod))){return undefined;}
    return scenarioMap.get(key(q,far,pod)) || null;
  }
  function config(model,backend){return configs.find(c=>c.model===model&&c.backend===backend) || null;}
  function lookupQuality(q,far,pod,mode){
    const row=getScenario(q,far,pod);
    if(row===undefined || !['raw','all'].includes(mode)) return {status:'UNSUPPORTED_INPUT'};
    const code=row?.[mode];
    if(!code) return {status:'NO_FEASIBLE_CANDIDATE'};
    const model=code==='C'?'Compact':'Large';
    const policy=mode==='raw'?'Raw':row.policy;
    const c=config(model,'NPU compiled');
    return {status:'FEASIBLE',model,policy,backend:c.backend,device:c.device,energy:c.energy,
      validation:model==='Compact'?(compactVal[`${q}|${policy}`]||null):null,
      test:null,testPass:true,
      evidence:'Main Tables 4–5; Supplement Tables S2–S3 (manuscript summary)'};
  }
  function lookupCapacity(q,far,pod,floor){
    const row=getScenario(q,far,pod);
    if(row===undefined || !capacityFloors.includes(Number(floor))) return {status:'UNSUPPORTED_INPUT'};
    if(!row || Number(floor)===149) return {status:'NO_FEASIBLE_CANDIDATE'};
    const model=row.all==='C'?'Compact':'Large';
    let backend;
    if(model==='Compact') {
      if(Number(floor)===120) backend='TensorRT FP16';
      else backend='NPU compiled';
    } else {
      if(Number(floor)>=100) return {status:'NO_FEASIBLE_CANDIDATE'};
      backend=Number(floor)===60?'TensorRT FP16':'NPU compiled';
    }
    const c=config(model,backend);
    const policy=row.policy;
    const gpu=backend==='TensorRT FP16';
    const test=gpu?(gpuTest[`${model}|${q}|${policy}`] || null):null;
    return {status:'FEASIBLE',model,policy,backend,device:c.device,energy:c.energy,
      validation:!gpu&&model==='Compact'?(compactVal[`${q}|${policy}`] || null):null,
      test,testPass:true,
      evidence:gpu?'Main Table 6; Supplement Table S22':'Main Table 6; Supplement Tables S2–S3'};
  }
  function rows90(){
    return qValues.flatMap(q=>farValues.flatMap(far=>podValues.flatMap(pod=>['raw','all'].map(mode=>{
      const r=lookupQuality(q,far,pod,mode);
      return {q,farCap:far,podFloor:pod,mode,status:r.status,model:r.model||'',backend:r.backend||'',policy:r.policy||'',totalCardJ:r.energy??'',validationPod:r.validation?.pod??'',validationFar:r.validation?.far??'',testPod:'',testFar:'',testPass:r.testPass??''};
    }))));
  }
  return {qValues,farValues,podValues,capacityFloors,configs,feasibleAll,compactVal,gpuTest,capacityAggregate,caseIds,getScenario,config,lookupQuality,lookupCapacity,rows90};
})();
