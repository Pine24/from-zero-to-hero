module('cheat', {
  "group": "Operate",
  "docs": [
    "syn",
    "tsC"
  ],
  "plain": "Keep this open while you work. Type a word to filter the list.",
  "words": "Angle brackets such as <code>&lt;host&gt;</code> mean \"put your own value here\".",
  "learned": [
    "Where the logs are",
    "Which ports matter",
    "Which command does what"
  ]
}, add => {
const ch=add('cheat','Cheat sheet',`<h1>Cheat sheet</h1><input type="search" id="cf" placeholder="Filter: log, port, uninstall…" aria-label="Filter cheat sheet"><div id="ct">${table(['What','Value'],[['Edge log','&lt;install_directory&gt;/var/log/edge.log'],['Supervisor log','&lt;install_directory&gt;/var/log/supervisor.log'],['Forwarder port','9997'],['HEC port','8088'],['Control plane management port (Enterprise)','8089'],['Service name','splunk-edge'],['Service status','sudo systemctl status splunk-edge.service'],['Uninstall with systemd','stop, disable, then bin/splunk-edge offboard'],['Network test','nc -v &lt;host&gt; &lt;port&gt;'],['Volume metrics index','_metrics'],['Cloud connection name','scpbridge'],['Cloud default destination','default_splunk_cloud_destination'],['Cloud credentials file','splunkclouduf.spl'],['Keep only matches','| where &lt;condition&gt;'],['Mask text','| eval _raw=replace(_raw, /regex/, "&lt;redacted&gt;")'],['Extract field','| rex field=_raw /(?P&lt;name&gt;pattern)/'],['Divert a subset','| route &lt;condition&gt;, [ | into $dest ]'],['Copy to side path','| thru [ | into $dest ]'],['Full copy to every path','| branch [ … ], [ … ]']])}</div>`);
$('#cf',ch).oninput=e=>$$('tbody tr',ch).forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
});
