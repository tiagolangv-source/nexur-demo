'use strict';
const key='nexur-pages-v1';
const day=(offset=0)=>{const d=new Date(); d.setDate(d.getDate()+offset); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const fmt=d=>d.split('-').reverse().join('/');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const users=[['m','Marta','Master'],['s','Sílvio','Supervisor'],['a','Ana','Corretor'],['b','Bruno','Corretor']].map(([id,name,role])=>({id,name,role,active:true}));
const products=['Seguro de vida','Consórcio imobiliário','Fundo de renda fixa'];
const contracts=[
 {owner:'a',name:'Carlos Exemplo da Silva',ref:'DEMO-SV-0001',partner:'Seguradora Exemplo',data:[['Prêmio anual','R$ 2.400,00'],['Renovação',fmt(day(15))],['Fim da vigência',fmt(day(20))]]},
 {owner:'b',name:'Daniela Exemplo Rocha',ref:'DEMO-CI-0001',partner:'Administradora Exemplo',data:[['Carta de crédito','R$ 300.000,00'],['Grupo / cota','0420 / 117'],['Próxima assembleia',fmt(day(5))]]},
 {owner:'a',name:'Eduardo Exemplo Lima',ref:'DEMO-RF-0001',partner:'Gestora Exemplo',data:[['Aporte inicial','R$ 50.000,00'],['Fim da carência',fmt(day(-10))],['Vencimento',fmt(day(25))]]}
];
function initial(){return {users,who:'m',contracts,leads:[['f','Fernanda','a',0],['g','Gustavo','a',-2],['i','Isabela','b',0],['c','Carlos','a',2]].map(([id,name,owner,n])=>({id,name,owner,date:day(n),history:[]})),tasks:[{id:'t1',name:'Apresentar as opções de reaplicação',owner:'a',date:day(),done:false},{id:'t2',name:'Enviar segunda via da apólice',owner:'a',date:day(-1),done:false}],targets:{a:10,b:4}}}
let db;
try{db=JSON.parse(localStorage.getItem(key))||initial()}catch{db=initial()}
const main=document.querySelector('main'), profile=document.querySelector('#perfil');
function save(){try{localStorage.setItem(key,JSON.stringify(db));return true}catch{alert('Seu navegador bloqueou o armazenamento. Alterações duram apenas nesta página.');return false}}
if(!localStorage.getItem(key))save();
function person(id){return db.users.find(u=>u.id===id)}
function me(){return person(db.who)}
function sees(owner){return me().role!=='Corretor'||db.who===owner}
function edits(owner){return me().role==='Master'||(me().role==='Corretor'&&db.who===owner)}
function href(route,title,cls='act'){return '<a class="'+cls+'" href="#'+esc(route)+'">'+esc(title)+'</a>'}
function option(v,t,selected){return '<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(t)+'</option>'}
function field(label,control){return '<label class="field">'+esc(label)+control+'</label>'}
function input(name,value='',type='text'){return '<input required maxlength="100" type="'+type+'" name="'+name+'" value="'+esc(value)+'">'}
function row(title,note,action=''){return '<article><div><h3>'+esc(title)+'</h3><small>'+esc(note)+'</small></div>'+action+'</article>'}
function heading(t,s=''){return '<h1>'+esc(t)+'</h1><p class="sub">'+esc(s)+'</p>'}
function section(t,html){return '<section class="section"><h2>'+esc(t)+'</h2>'+(html||'<p class="empty">Nenhum item.</p>')+'</section>'}
function card(title,n,route){return '<a class="card" href="#'+route+'">'+esc(title)+'<strong>'+esc(n)+'</strong></a>'}
function listLeads(){return db.leads.filter(l=>sees(l.owner))}
function leadRow(l){return row(l.name,fmt(l.date)+' · '+person(l.owner).name,href('lead/'+l.id,'Abrir retorno'))}
function contractRow(c){const i=db.contracts.indexOf(c);return row(products[i],c.name+' · '+c.ref,href('contrato/'+i,'Ver contrato'))}
function home(){const due=listLeads().filter(l=>!l.closed&&l.date<=day());return heading('Para começar o dia',fmt(day())+' · '+me().name)+'<div class="grid">'+card('Retornos até hoje',due.length,'leads')+card('Atividades abertas',db.tasks.filter(t=>sees(t.owner)&&!t.done).length,'agenda')+card('Contratos ativos',db.contracts.filter(c=>sees(c.owner)).length,'contratos')+'</div>'+section('Contatos para acompanhar',due.map(leadRow).join(''))+section('Metas do mês',goals(false))}
function agenda(date=day()){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))date=day();
const today=date===day();const due=d=>d===date||(today&&d<date);
const tasks=db.tasks.filter(t=>sees(t.owner)&&!t.done&&due(t.date)).map(t=>row(t.name,fmt(t.date)+(t.date<date?' · Atrasada':' · Atividade'),edits(t.owner)?'<button data-task="'+esc(t.id)+'">Concluir</button>':'')).join('');
return heading('Agenda','Tarefas, retornos e datas dos contratos.')+'<div class="bar"><label>Consultar dia <input type="date" id="agendaDate" value="'+date+'"></label>'+href('agenda/'+day(),'Hoje','alt act')+'</div>'+section('Retornos',listLeads().filter(l=>!l.closed&&due(l.date)).map(leadRow).join(''))+section('Atividades',tasks)+section('Datas dos contratos',db.contracts.filter(c=>sees(c.owner)).map(c=>c.data.filter(([k])=>['Renovação','Fim da vigência','Próxima assembleia','Fim da carência','Vencimento'].includes(k)).filter(([,v])=>today||v===fmt(date)).map(([k,v])=>row(k,c.name+' · '+v,href('contrato/'+db.contracts.indexOf(c),'Ver contrato'))).join('')).join(''))}
function goals(detail=true){return Object.entries(db.targets).filter(([id])=>sees(id)).map(([id,target])=>{const sold=db.contracts.filter(c=>c.owner===id);return '<article><div><h3>'+esc(person(id).name)+'</h3><p>'+sold.length+' de '+target+' vendas · '+Math.floor(100*sold.length/target)+'% · Faltam '+Math.max(0,target-sold.length)+'</p><progress value="'+sold.length+'" max="'+target+'"></progress></div>'+href('meta/'+id,'Conferir vendas')+'</article>'}).join('')||'<p>Sem meta cadastrada para este perfil.</p>'}
function accounts(id){if(me().role!=='Master')return heading('Acesso disponível para o Master');if(id){const u=person(id)||{name:'',role:'Corretor',active:true};return heading(id==='novo'?'Novo usuário':'Editar usuário')+'<form id="account">'+field('Nome fictício',input('name',u.name))+field('Perfil','<select name="role">'+['Corretor','Supervisor','Master'].map(r=>option(r,r,u.role)).join('')+'</select>')+field('Situação','<select name="active">'+option('1','Ativo',u.active?'1':'0')+option('0','Desativado',u.active?'1':'0')+'</select>')+'<div class="row"><button>Salvar usuário</button>'+href('usuarios','Voltar','alt act')+'</div></form>'}
return heading('Usuários','Gerencie as contas fictícias deste navegador.')+href('usuarios/novo','Novo usuário')+db.users.map(u=>row(u.name,u.role+' · '+(u.active?'Ativo':'Desativado'),href('usuarios/'+u.id,'Editar'))).join('')}
function leads(tab='hoje'){const filters={hoje:['Hoje',l=>!l.closed&&l.date===day()],atrasados:['Atrasados',l=>!l.closed&&l.date<day()],proximos:['Próximos',l=>!l.closed&&l.date>day()],encerrados:['Encerrados',l=>l.closed]};if(!filters[tab])tab='hoje';return heading('Leads do dia')+'<div class="bar">'+Object.entries(filters).map(([k,[t]])=>href('leads/'+k,t,k===tab?'on':'')).join('')+'</div>'+section(filters[tab][0],listLeads().filter(filters[tab][1]).map(leadRow).join(''))}
function lead(id){const l=listLeads().find(x=>x.id===id);if(!l)return heading('Retorno indisponível');return heading(l.name,'Responsável: '+person(l.owner).name+' · Retorno: '+fmt(l.date))+(edits(l.owner)&&!l.closed?'<form id="contact">'+field('Resultado','<select name="result">'+['Sem resposta','Contato realizado','Retorno agendado','Sem interesse'].map(x=>option(x,x)).join('')+'</select>')+field('Próximo contato',input('date',l.date,'date'))+field('Observação (opcional)','<input name="note" maxlength="180">')+'<button>Registrar contato</button></form>':'')+section('Histórico',l.history.map(h=>row(h.result,fmt(h.day)+' · '+h.actor+(h.note?' · '+h.note:'')+(h.next?' · Retorno em '+fmt(h.next):''))).join(''))}
const labels={inicio:'Início',agenda:'Agenda',leads:'Leads do dia',metas:'Metas',clientes:'Clientes',contratos:'Contratos',usuarios:'Usuários'};
function render(){const [page='inicio',id]=location.hash.slice(1).split('/');profile.innerHTML=db.users.filter(u=>u.active).map(u=>option(u.id,u.name+' · '+u.role,db.who)).join('');document.querySelector('nav').innerHTML=Object.entries(labels).filter(([k])=>k!=='usuarios'||me().role==='Master').map(([k,v])=>'<a '+(k===(page||'inicio')?'aria-current="page"':'')+' href="#'+k+'">'+v+'</a>').join('');let html;
switch(page){case 'usuarios':html=accounts(id);break;case 'agenda':html=agenda(id);break;case 'leads':html=leads(id);break;case 'lead':html=lead(id);break;case 'metas':html=heading('Metas','Vendas por corretor no período da demonstração.')+goals();break;case 'meta':html=sees(id)&&db.targets[id]?heading('Vendas de '+person(id).name)+db.contracts.filter(c=>c.owner===id).map(contractRow).join(''):heading('Meta indisponível');break;
case 'clientes':html=heading('Clientes')+db.contracts.filter(c=>sees(c.owner)).map(c=>row(c.name,'Carteira de '+person(c.owner).name,href('cliente/'+db.contracts.indexOf(c),'Abrir ficha'))).join('');break;
case 'contratos':html=heading('Contratos','Selecione um dos serviços da carteira.')+db.contracts.filter(c=>sees(c.owner)).map(contractRow).join('');break;
case 'cliente':case 'contrato':{const c=db.contracts[id];if(!c||!sees(c.owner)){html=heading('Ficha indisponível');break}if(page==='cliente'){html=heading(c.name,'Carteira de '+person(c.owner).name)+section('Contratos',contractRow(c));break}html=heading(products[id],c.name+' · '+c.ref)+row(c.partner,'Situação: Ativo')+c.data.map(([k,v])=>row(k,v)).join('')+section('Comissões',id==='0'?(me().role!=='Corretor'?row('Empresa','15% do prêmio anual · R$ 360,00'):'')+(me().role!=='Supervisor'?row('Corretor','5% do prêmio anual · R$ 120,00'):''):row('Pendente de parametrização','Percentual deste serviço em aberto.'));break}
default:html=home()}main.innerHTML=html;document.title='NEXUR · '+(main.querySelector('h1')?.textContent||'Demonstração')}
profile.onchange=()=>{db.who=profile.value;save();location.hash='inicio';render()};
main.onchange=e=>{if(e.target.id==='agendaDate'&&e.target.value)location.hash='agenda/'+e.target.value};
main.onclick=e=>{const id=e.target.dataset.task;if(id){const t=db.tasks.find(x=>x.id===id);if(t&&edits(t.owner)){t.done=true;save();render()}}};
main.onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),id=location.hash.split('/')[1];if(e.target.id==='account'&&me().role==='Master'){const name=f.get('name').trim(),role=f.get('role'),active=f.get('active')==='1';
if(!name){alert('Informe o nome.');return}if(db.users.some(u=>u.id===id&&u.active&&u.role==='Master')&&(!active||role!=='Master')&&!db.users.some(u=>u.id!==id&&u.active&&u.role==='Master')){alert('Mantenha ao menos um Master ativo.');return}
const u=person(id);if(u)Object.assign(u,{name,role,active});else db.users.push({id:crypto.randomUUID(),name,role,active});if(!me().active)db.who=db.users.find(u=>u.active&&u.role==='Master').id;save();location.hash=me().role==='Master'?'usuarios':'inicio';render()}
if(e.target.id==='contact'){const l=listLeads().find(x=>x.id===id);if(!l||!edits(l.owner)||l.closed)return;l.closed=f.get('result')==='Sem interesse';l.date=f.get('date');l.history.unshift({actor:me().name,day:day(),result:f.get('result'),note:f.get('note').trim(),next:l.closed?'':l.date});save();render()}};
window.addEventListener('hashchange',render);render();
