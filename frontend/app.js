async function checkSite() {
    const url = document.getElementById('urlInput').value;
    if (!url) return alert("Enter a URL first!");

    document.getElementById('loader').classList.remove('hidden');
    document.getElementById('results').classList.add('hidden');

    try {
        const response = await fetch('http://localhost:3000/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });

        const data = await response.json();

        if (data.error) throw new Error(data.error); // Catch backend internal errors

        // Update UI
        document.getElementById('scoreValue').innerText = data.ai.score;
        document.getElementById('statusBadge').innerText = data.ai.status.toUpperCase();
        document.getElementById('aiReason').innerText = data.ai.reason;
        document.getElementById('domainAge').innerText = data.technical.createdDate;

        // Apply Colors
        const color = data.ai.score > 75 ? '#4ade80' : (data.ai.score > 40 ? '#fbbf24' : '#f87171');
        document.getElementById('scoreValue').style.color = color;

        document.getElementById('loader').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');

    } catch (err) {
        console.error(err);
        alert("⚠️ CRITICAL ERROR: " + err.message);
        document.getElementById('loader').classList.add('hidden');
    }
}