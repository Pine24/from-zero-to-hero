module('install', {
  "group": "Deploy",
  "docs": [
    "inst"
  ],
  "plain": "First you create a named group in the web interface. Then you run a command on each server to join it to the group. Every server in the group does the same job.",
  "words": "An <b>Edge Processor</b> is the group. An <b>instance</b> is one server running it. <b>systemd</b> is the Linux service manager that starts programs at boot and restarts them if they fail.",
  "learned": [
    "You can tell an Edge Processor from an instance",
    "You know why systemd matters",
    "You know what Healthy means"
  ]
}, add => {
const ins=add('install','Add and install',`<h1>Add an Edge Processor, then install instances</h1><p class="lead">An Edge Processor is the logical group. Instances are the hosts that run it and share its configuration.</p>
 <div class="card"><b>1. Add it in the UI</b><ol><li>Edge Processors → New Edge Processor. Name it.</li><li>Choose a <b>default destination</b> so unprocessed data is not dropped.</li><li>Set the persistent queue Storage size.</li><li>Select inputs (forwarders, HEC, syslog) and TLS or mTLS. Save.</li></ol></div>
 <h2>2. Install on the host</h2><div class="row"><button data-sd="0" class="sel">Without systemd</button><button data-sd="1">With systemd (recommended for production)</button></div>
 <div class="card" id="inst"></div>
 <h2>Scale out</h2><p>Repeat on another host. Point forwarders at all instances (a DNS record that maps them keeps <code>outputs.conf</code> simple) and put a load balancer in front of HEC.</p>
 <div class="callout">The install command copied from the UI contains environment details and a short-lived token (valid 5 minutes). Share it only with trusted people.</div>`);
const copyStep='In the UI: Edge Processors → Actions → <b>Install/uninstall</b> → Step 1 → Copy to clipboard. The command is generated for your environment, so this course does not invent one.';
const INST=[[['Copy the install command',copyStep],['Run it on the host','Run it in the target directory. Use sudo only if you listen on ports below 1024. It creates a <code>splunk-edge</code> directory.'],['Verify','Actions → View instances. Wait for <b>Healthy</b>. Without systemd it will not restart after a reboot.']],
 [['Create a group and user',code('sudo groupadd <group_name>\nsudo useradd -d <install_location>/splunk-edge -g <group_name> -m -s /bin/bash <username>')],
 ['Copy and edit the command',copyStep+' Delete the line starting <code>nohup ./splunk-edge/bin/splunk-edge run</code>, then run the rest as the new user.'],
 ['Edit the service file',`In <code>&lt;install_directory&gt;/etc/splunk-edge.service</code> under [Service], confirm User and Group and set:${code('KillMode=mixed')}`],
 ['Register and start',code('sudo chown -R <username>:<group_name> <install_directory>\nsudo cp <install_directory>/etc/splunk-edge.service /etc/systemd/system\nsudo systemctl daemon-reload\nsudo systemctl enable splunk-edge\nsudo systemctl start splunk-edge')],
 ['Verify',code('sudo systemctl status splunk-edge.service')+'Expect "active (running)", and Healthy under View instances. SELinux hosts may need the binary relabelled; see Troubleshooting.']]];
const sd=k=>{stepper($('#inst',ins),INST[k]);$$('[data-sd]',ins).forEach(b=>b.classList.toggle('sel',+b.dataset.sd===k))};ins.addEventListener('click',e=>{const b=e.target.closest('[data-sd]');if(b)sd(+b.dataset.sd)});sd(0);
});
