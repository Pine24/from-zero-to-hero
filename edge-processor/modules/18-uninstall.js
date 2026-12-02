module('uninstall', {
  "group": "Operate",
  "docs": [
    "un"
  ],
  "plain": "Removing a server is like closing a shop: stop customers arriving, finish serving those inside, then lock up.",
  "words": "<b>In flight</b> data has arrived but has not been delivered yet. <b>Offboard</b> removes the instance from the control plane.",
  "learned": [
    "Redirect senders first",
    "The command differs with and without systemd",
    "Clean up DNS, load balancers and forwarders"
  ]
}, add => {
const un=add('uninstall','Uninstall safely',`<h1>Remove an instance without losing data</h1><p class="lead">Uninstalling can drop data in flight. Drain first.</p>
 <div class="card" id="unord"></div>
 <h2>Is it managed by systemd?</h2>${code('sudo systemctl status splunk-edge.service')}<p><small>"Unit splunk-edge.service could not be found" means it is not.</small></p>
 <div class="grid"><div class="card"><b>Without systemd</b><p>Actions → Install/uninstall → Step 1 → <b>Uninstall</b> tab → copy and run on the host.</p></div><div class="card"><b>With systemd</b>${code('sudo systemctl stop splunk-edge\nsudo systemctl disable splunk-edge\n<install_directory>/bin/splunk-edge offboard')}</div></div>
 <h2>Clean up</h2><ul><li>Remove the host from forwarder <code>outputs.conf</code>, load balancers, DNS and syslog senders.</li><li>Delete an Edge Processor only after every instance is uninstalled or Disconnected: Actions → Delete Edge Processor.</li><li>"Delete instance" is for hosts removed without the uninstall command and never coming back.</li></ul>`);
order($('#unord',un),['Redirect data sources away','Remove the pipelines','Run the uninstall or offboard command','Confirm it is gone in View instances','Clean up outputs.conf, load balancer and DNS','Delete the Edge Processor if it is empty']);
});
