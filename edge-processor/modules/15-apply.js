module('apply', {
  "group": "Pipelines",
  "docs": [
    "mk",
    "ver"
  ],
  "plain": "Writing a recipe does not cook dinner. A saved pipeline does nothing until you apply it to an Edge Processor. This is the full journey.",
  "words": "<b>Apply</b> means deploy the pipeline to instances. <b>Preview</b> runs it on sample events so you can check the result first.",
  "learned": [
    "Save and apply are different",
    "Preview before you apply",
    "Verify the data arrived"
  ]
}, add => {
const ap=add('apply','Build and apply',`<h1>From blank page to applied pipeline</h1><p class="lead">Writing SPL2 is half the job. Here is the full path through the UI.</p><div class="card" id="apst"></div><div class="card" id="apord"></div>`);
stepper($('#apst',ap),[['New pipeline','Pipelines → New pipeline → Blank pipeline.'],['Partition','Add conditions: field, Keep or Remove, operator, value. This decides which data enters.'],['Sample data','Optional but worth it. Paste events so preview has something to show.'],['Destination','Pick it. For Splunk destinations choose index routing: default, only events with no index, or all events.'],['Actions and preview','Add actions or type SPL2. Use Preview, including "Preview up to this action", to debug step by step.'],['Save','Save pipeline, name and describe it. Saving alone changes nothing on your instances.'],['Apply','Actions → Apply/Remove → select Healthy Edge Processors → Save.'],['Verify','Instance health returns to Healthy. Then open the Edge Processor to check inbound and outbound data, and search the target index.']]);
order($('#apord',ap),['Set the partition','Add sample data','Choose the destination','Preview your actions','Save the pipeline','Apply it to an Edge Processor','Verify data in the index']);
});
