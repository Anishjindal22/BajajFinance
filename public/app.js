const nodesInput = document.getElementById('nodes');
const submitBtn = document.getElementById('submitBtn');
const loadExampleBtn = document.getElementById('loadExample');
const status = document.getElementById('status');
const response = document.getElementById('response');
const treeView = document.getElementById('treeView');
const apiBaseUrl = (window.__APP_CONFIG__ && window.__APP_CONFIG__.API_BASE_URL) || window.location.origin;

const example = [
  'A->B', 'A->C', 'B->D', 'C->E', 'E->F',
  'X->Y', 'Y->Z', 'Z->X',
  'P->Q', 'Q->R',
  'G->H', 'G->H', 'G->I',
  'hello', '1->2', 'A->'
].join(', ');

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle('error', isError);
}

function renderTreeNode(node) {
  const [label, children] = Object.entries(node)[0];
  const entries = Object.entries(children || {});

  if (!entries.length) {
    const leaf = document.createElement('li');
    leaf.textContent = label;
    return leaf;
  }

  const item = document.createElement('li');
  item.textContent = label;
  const list = document.createElement('ul');
  list.className = 'tree';
  for (const [childLabel, childTree] of entries) {
    list.appendChild(renderTreeNode({ [childLabel]: childTree }));
  }
  item.appendChild(list);
  return item;
}

function renderResponse(data) {
  response.textContent = JSON.stringify(data, null, 2);

  if (!data?.hierarchies?.length) {
    treeView.className = 'tree-view empty';
    treeView.textContent = 'No valid hierarchies returned.';
    return;
  }

  treeView.className = 'tree-view';
  treeView.innerHTML = '';

  for (const hierarchy of data.hierarchies) {
    const card = document.createElement('section');
    card.className = 'hierarchy';

    const header = document.createElement('div');
    header.className = 'hierarchy-header';
    header.innerHTML = `<strong>Root ${hierarchy.root}</strong><span>${hierarchy.has_cycle ? 'Cycle detected' : `Depth ${hierarchy.depth}`}</span>`;
    card.appendChild(header);

    if (hierarchy.has_cycle) {
      const message = document.createElement('p');
      message.textContent = 'Cycle groups return an empty tree by specification.';
      card.appendChild(message);
    } else {
      const list = document.createElement('ul');
      list.className = 'tree';
      list.appendChild(renderTreeNode(hierarchy.tree));
      card.appendChild(list);
    }

    treeView.appendChild(card);
  }
}

async function submitData() {
  setStatus('Submitting...');

  let data;
  try {
    data = nodesInput.value
      .split(/,|\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  } catch (error) {
    setStatus('Please enter a comma-separated list of node edges.', true);
    return;
  }

  try {
    const result = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/bfhl`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data }),
    });

    if (!result.ok) {
      throw new Error(`Request failed with status ${result.status}`);
    }

    const payload = await result.json();
    renderResponse(payload);
    setStatus('Response received.');
  } catch (error) {
    setStatus(`API call failed: ${error.message}`, true);
  }
}

submitBtn.addEventListener('click', submitData);
loadExampleBtn.addEventListener('click', () => {
  nodesInput.value = example;
  setStatus('Example loaded.');
});

renderResponse({});