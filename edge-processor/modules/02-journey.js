module('journey', {
  "group": "Understand"
}, add => {
add('journey','The whole journey',`<h1>From nothing to working, on one page</h1><p class="lead">The big picture before the details. Click a stage to jump to its module.</p><ol class="road">${[['requirements','Prepare','Check the server, ports and clock.'],['setup','Connect','Do the one-time control plane setup.'],['install','Install','Create the Edge Processor and add servers.'],['sources','Send data','Point forwarders, HTTP senders or devices at it.'],['apply','Add rules','Build a pipeline, preview it, apply it.'],['trouble','Look after it','Watch status, fix problems.'],['uninstall','Retire','Drain and remove it cleanly.']].map(([id,t,d])=>`<li><a href="#${id}"><b>${t}</b><span>${d}</span></a></li>`).join('')}</ol>`);
});
