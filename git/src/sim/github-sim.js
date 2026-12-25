export const githubState = () => ({user:'ada',repos:{}});
export const normalizeRepo = name => name.trim().replace(/[^a-zA-Z0-9_.-]/g,'-');
export function createRepo(state,details) {
  const name=normalizeRepo(String(details.name??''));
  if (!name || name==='.' || name==='..') return {ok:false,state,message:'Repository name is required.'};
  if (Object.keys(state.repos).some(key=>key.toLowerCase()===name.toLowerCase())) {
    return {ok:false,state,message:`The repository ${name} already exists on this account.`};
  }
  const files={};
  if(details.readme) files['README.md']='# '+name+'\n';
  if(details.gitignoreTemplate==='Node') files['.gitignore']='node_modules/\n';
  if(details.license==='MIT') files.LICENSE='MIT License';
  const commits=Object.keys(files).length?[{hash:'initial',author:state.user,msg:'Initial commit',changed:Object.keys(files)}]:[];
  const repo={name,owner:state.user,description:String(details.description??'').trim(),visibility:details.visibility==='private'?'private':'public',
    collaborators:{},defaultBranch:'main',license:details.license==='MIT'?'MIT':null,files,commits,stars:0};
  return {ok:true,state:{...state,repos:{...state.repos,[name]:repo}},repo,message:`Created ${state.user}/${name}.`};
}
export const canPush=(user,repo)=>user===repo.owner || (Object.hasOwn(repo.collaborators,user)&&repo.collaborators[user]==='accepted');
export const canSee=(user,repo)=>repo.visibility==='public'||canPush(user,repo);
export const invite=(repo,user)=>user==='sam'&&!Object.hasOwn(repo.collaborators,user)
  ? {...repo,collaborators:{...repo.collaborators,[user]:'pending'}}:repo;
export const accept=(repo,user)=>Object.hasOwn(repo.collaborators,user)&&repo.collaborators[user]==='pending'
  ? {...repo,collaborators:{...repo.collaborators,[user]:'accepted'}}:repo;
export const visibility=(repo,mode,name)=>name===repo.name&&['private','public'].includes(mode)?{...repo,visibility:mode}:repo;
export function repoPage(repo,user) {
  if (!canSee(user,repo)) return null;
  const path=repo.owner+'/'+repo.name;
  const https='https://github.com/'+path+'.git';
  return {
    tabs:['Code','Issues','Pull requests','Actions',...(user===repo.owner?['Settings']:[])],
    branch:repo.defaultBranch,count:repo.commits.length,latest:repo.commits.at(-1),
    files:Object.keys(repo.files).sort().map(name=>{
      const commit=repo.lastChanges?.[name]??repo.commits.findLast(item=>item.changed.includes(name));
      return {name,caption:commit?.msg,author:commit?.author};
    }),
    https,ssh:'git@github.com:'+path+'.git',
    setup:[
      {heading:'…or create a new repository on the command line',lines:[
        `echo "# ${repo.name}" >> README.md`,'git init','git add README.md','git commit -m "first commit"','git branch -M main',
        'git remote add origin '+https,'git push -u origin main',
      ]},
      {heading:'…or push an existing repository from the command line',lines:[
        'git remote add origin '+https,'git branch -M main','git push -u origin main',
      ]},
    ],
  };
}
