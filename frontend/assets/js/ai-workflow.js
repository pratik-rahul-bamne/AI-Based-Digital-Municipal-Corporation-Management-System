// Lightweight frontend to submit AI jobs, poll status, and display results
const form = document.getElementById('ai-form');
const submitBtn = document.getElementById('submit-btn');
const spinner = document.getElementById('spinner');
const statusArea = document.getElementById('status-area');
const resultArea = document.getElementById('result-area');

function setLoading(loading){
  submitBtn.disabled = loading;
  spinner.classList.toggle('hidden', !loading);
}

async function submitJob(formData){
  const resp = await fetch('/api/ai/process', {method:'POST', body: formData});
  if(!resp.ok) throw new Error('Failed to submit job');
  return resp.json();
}

async function pollStatus(jobId){
  const resp = await fetch(`/api/ai/status/${jobId}`);
  if(!resp.ok) throw new Error('Status fetch failed');
  return resp.json();
}

async function fetchResult(jobId){
  const resp = await fetch(`/api/ai/result/${jobId}`);
  if(!resp.ok) throw new Error('Result fetch failed');
  return resp.json();
}

function renderStatus(status){
  statusArea.innerHTML = '';
  const p = document.createElement('p');
  p.textContent = `Job ${status.job_id} — ${status.status} (${status.progress}%)`;
  statusArea.appendChild(p);
  if(status.error){
    const e = document.createElement('pre'); e.textContent = status.error; statusArea.appendChild(e);
  }
}

function renderResult(res){
  resultArea.innerHTML = '';
  if(res.result){
    const r = res.result;
    if(r.ward_id) {
      const h = document.createElement('h3'); h.textContent = `Ward: ${r.ward_id}`; resultArea.appendChild(h);
    }

    // Show water and garbage summaries if available
    if(r.water){
      const w = document.createElement('div');
      w.innerHTML = `<strong>Water Risk:</strong> ${r.water.risk_level} (${r.water.risk_score})`;
      resultArea.appendChild(w);
    }
    if(r.garbage){
      const g = document.createElement('div');
      g.innerHTML = `<strong>Garbage Likelihood:</strong> ${r.garbage.likelihood} (${r.garbage.likelihood_score})`;
      resultArea.appendChild(g);
    }

    // Overall score and action
    const overall = document.createElement('div');
    overall.innerHTML = `<strong>Overall Score:</strong> ${r.overall_score}`;
    resultArea.appendChild(overall);

    const action = document.createElement('div');
    action.innerHTML = `<strong>Automated Action:</strong> <span class="badge ${r.automated_action==='escalate_to_field_team'?'critical':r.automated_action==='schedule_inspection'?'high':'monitor'}">${r.automated_action}</span>`;
    resultArea.appendChild(action);

    // Confidence and timestamp
    const meta = document.createElement('div');
    meta.className = 'muted';
    meta.textContent = `Processed at: ${r.processed_at}`;
    resultArea.appendChild(meta);
  } else {
    resultArea.textContent = JSON.stringify(res, null, 2);
  }
}

form.addEventListener('submit', async (ev)=>{
  ev.preventDefault();
  setLoading(true);
  statusArea.innerHTML = '<p class="muted">Submitting job…</p>';

  try{
    const fd = new FormData();
    fd.append('job_type', document.getElementById('job_type').value);
    const ward = document.getElementById('ward_id').value; if(ward) fd.append('ward_id', ward);
    const month = document.getElementById('month').value; if(month) fd.append('month', month);
    const fileInput = document.getElementById('file'); if(fileInput.files.length) fd.append('file', fileInput.files[0]);

    const {job_id} = await submitJob(fd);
    statusArea.innerHTML = `<p>Job queued: ${job_id}</p>`;

    // Poll until complete
    let finished = false;
    while(!finished){
      await new Promise(r=>setTimeout(r, 900));
      const st = await pollStatus(job_id);
      renderStatus(st);
      if(st.status === 'completed'){
        finished = true;
        const res = await fetchResult(job_id);
        renderResult(res);
      }
      if(st.status === 'failed'){
        finished = true;
        statusArea.innerHTML += '<p class="muted">Job failed. Check logs.</p>';
      }
    }

  }catch(err){
    statusArea.innerHTML = `<p class="muted">Error: ${err.message}</p>`;
  }finally{
    setLoading(false);
  }
});
