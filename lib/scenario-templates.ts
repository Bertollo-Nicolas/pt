import {buildRangeMap,getRangeActionDefs} from './poker';
import {getRangeGroups} from './range-options';
import {emptyScenarioData,positionsFor,sourceHands,type Position,type ScenarioDrillData,type TrainingScenario} from './scenario-drill';
import type {RmData} from './types';

export function inferScenarioContext(title:string,path:string){
  const position=(text:string)=>text.replace(/\d+(?:[.,]\d+)?\s*bb\b/gi,'').toUpperCase().match(/\b(UTG|HJ|CO|BTN|BU|SB|BB)\b/)?.[1];
  const detected=position(title)??path.split('/').reverse().map(position).find(Boolean)??'SB';
  const hero=(detected==='BU'?'BTN':detected) as Position;
  const stackFrom=(text:string)=>{
    const explicit=text.match(/(\d+(?:[.,]\d+)?)\s*bb\b/i)?.[1];
    const cleaned=text.replace(/\d+(?:[.,]\d+)?\s*(?:x|max|handed|joueurs)\b/gi,'');
    const value=Number((explicit??cleaned.match(/\b\d+(?:[.,]\d+)?\b/)?.[0]??'').replace(',','.'));
    return value>=2&&value<=1000?value:undefined;
  };
  const stack=stackFrom(title)??path.split('/').reverse().map(stackFrom).find(value=>value!==undefined)??25;
  const format=title+' / '+path;
  const count=Number(format.match(/\b([2-6])\s*[- ]?\s*(?:max|handed|joueurs|way)\b/i)?.[1]);
  let players=/\bHU\b|heads[ -]?up/i.test(format)?2:count||(/\bspin\b/i.test(format)?3:['SB','BB'].includes(hero)?2:6);
  while(players<6&&!positionsFor(players).includes(hero))players++;
  return {hero,stack,players};
}
/** Add only missing source templates; never rewrite user scenarios or resurrect deletions. */
export function ensureScenarioTemplates(data:RmData|null,current:ScenarioDrillData=emptyScenarioData()):ScenarioDrillData{
  if(!data)return current;
  const keyOf=(catId:string,tabId:string,action:string)=>JSON.stringify([catId,tabId,action]);
  const seen=new Set(current.generatedSources??[]),existing=new Set(current.scenarios.map(item=>keyOf(item.catId,item.tabId,item.sourceAction)));
  const added:TrainingScenario[]=[];
  for(const group of getRangeGroups(data))for(const tab of group.tabs){
    const source=data.categories[group.catId].tabs![tab.id];
    for(const [action]of getRangeActionDefs(buildRangeMap(source.rangeList,data.ranges))){
      const key=keyOf(group.catId,tab.id,action);
      if(seen.has(key)||!sourceHands(data,{catId:group.catId,tabId:tab.id,sourceAction:action}).length)continue;
      seen.add(key);
      if(existing.has(key))continue;
      const id='auto-'+Array.from(new TextEncoder().encode(key),byte=>byte.toString(16).padStart(2,'0')).join('');
      added.push({id,name:action.slice(0,100),catId:group.catId,tabId:tab.id,sourceAction:action,...inferScenarioContext(tab.name,group.path),version:2,moves:[],steps:[]});
    }
  }
  if(!added.length&&seen.size===(current.generatedSources?.length??0))return current;
  return {...current,scenarios:[...current.scenarios,...added],generatedSources:[...seen]};
}
