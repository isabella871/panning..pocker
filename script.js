const FIBONACCI = [0, 0.5, 1, 2, 3, 5, 8, 13, 20, 40, 100, '?'];
let stories = [];
let participants = [];
let estimates = {};
let finalEstimates = {};
let timeboxSeconds = 300;
let timerInterval = null;

function updateStoryList() {
    const storyList = document.getElementById('storyList');
    const storySelect = document.getElementById('storySelect');
    storyList.innerHTML = '';
    storySelect.innerHTML = '<option value="">Selecciona una historia a estimar</option>';
    stories.forEach((story, index) => {
        const li = document.createElement('li');
        li.textContent = `${story} (SP: ${finalEstimates[story] || 'No estimado'})`;
        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'Eliminar';
        removeBtn.onclick = () => removeStory(index);
        li.appendChild(removeBtn);
        storyList.appendChild(li);
        
        const option = document.createElement('option');
        option.value = story;
        option.textContent = story;
        storySelect.appendChild(option);
    });
}

function updateParticipantList() {
    const participantList = document.getElementById('participantList');
    participantList.innerHTML = '';
    participants.forEach((participant, index) => {
        const li = document.createElement('li');
        li.textContent = participant;
        const removeBtn = document.createElement('button');
        removeBtn.textContent = 'Eliminar';
        removeBtn.onclick = () => removeParticipant(index);
        li.appendChild(removeBtn);
        participantList.appendChild(li);
    });
}

function updateFinalEstimates() {
    const finalEstimatesList = document.getElementById('finalEstimates');
    finalEstimatesList.innerHTML = '';
    for (const [story, sp] of Object.entries(finalEstimates)) {
        const li = document.createElement('li');
        li.textContent = `${story}: ${sp} SP`;
        finalEstimatesList.appendChild(li);
    }
}

function addStory() {
    const storyInput = document.getElementById('storyInput');
    const story = storyInput.value.trim();
    if (story && !stories.includes(story)) {
        stories.push(story);
        storyInput.value = '';
        updateStoryList();
    } else {
        alert('Ingrese una descripción de historia única.');
    }
}

function removeStory(index) {
    const story = stories[index];
    stories.splice(index, 1);
    delete estimates[story];
    delete finalEstimates[story];
    updateStoryList();
}

function addParticipant() {
    const participantInput = document.getElementById('participantInput');
    const inputValue = participantInput.value.trim();
    if (!inputValue) {
        alert('Introduzca al menos un nombre de participante.');
        return;
    }
    // Permitir varios nombres separados por coma
    const newParticipants = inputValue.split(',').map(p => p.trim()).filter(p => p);
    let added = false;
    newParticipants.forEach(participant => {
        if (participant && !participants.includes(participant)) {
            participants.push(participant);
            added = true;
        }
    });
    participantInput.value = '';
    if (added) {
        updateParticipantList();
    } else {
        alert('Todos los nombres ya existen o son inválidos.');
    }
}

function removeParticipant(index) {
    const participant = participants[index];
    participants.splice(index, 1);
    for (const story in estimates) {
        delete estimates[story][participant];
    }
    updateParticipantList();
}

function setTimebox() {
    const timeboxInput = document.getElementById('timeboxInput');
    const minutes = parseFloat(timeboxInput.value);
    if (minutes > 0) {
        timeboxSeconds = minutes * 60;
        document.getElementById('currentTimebox').textContent = minutes;
    } else {
        alert('Introduzca un intervalo de tiempo válido en minutos.');
    }
}

function startEstimation() {
    const storySelect = document.getElementById('storySelect');
    const story = storySelect.value;
    if (!story) {
        alert('Seleccione una historia a estimar.');
        return;
    }
    if (participants.length === 0) {
        alert('Agregar al menos un participante');
        return;
    }
    if (finalEstimates[story]) {
        alert(`Historia '${story}' estimada con ${finalEstimates[story]} SP.`);
        return;
    }

    document.getElementById('currentStory').textContent = story;
    document.getElementById('votingArea').style.display = 'block';
    document.getElementById('resultsArea').style.display = 'none';

    const voteInputs = document.getElementById('voteInputs');
    voteInputs.innerHTML = '';
    participants.forEach(participant => {
        const div = document.createElement('div');
        div.innerHTML = `
            <label>${participant}: </label>
            <select id="vote-${participant}">
                ${FIBONACCI.map(val => `<option value="${val}">${val}</option>`).join('')}
            </select>
        `;
        voteInputs.appendChild(div);
    });

    // Start timer
    let timeLeft = timeboxSeconds;
    document.getElementById('timer').textContent = timeLeft;
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('timer').textContent = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            alert('¡Se acabó el tiempo límite! ¡Revelen sus votos!');
            revealVotes();
        }
    }, 1000);
}

function revealVotes() {
    clearInterval(timerInterval);
    const story = document.getElementById('storySelect').value;
    const votes = {};
    participants.forEach(participant => {
        const vote = document.getElementById(`vote-${participant}`).value;
        votes[participant] = vote;
    });
    estimates[story] = votes;

    const voteResults = document.getElementById('voteResults');
    voteResults.innerHTML = '';
    for (const [participant, vote] of Object.entries(votes)) {
        const li = document.createElement('li');
        li.textContent = `${participant}: ${vote}`;
        voteResults.appendChild(li);
    }

    const numericVotes = Object.values(votes).filter(v => v !== '?').map(Number);
    document.getElementById('lowestVote').textContent = numericVotes.length ? Math.min(...numericVotes) : 'N/A';
    document.getElementById('highestVote').textContent = numericVotes.length ? Math.max(...numericVotes) : 'N/A';
    document.getElementById('resultStory').textContent = story;
    document.getElementById('votingArea').style.display = 'none';
    document.getElementById('resultsArea').style.display = 'block';
}

function submitConsensus() {
    const story = document.getElementById('storySelect').value;
    const consensusInput = document.getElementById('consensusInput').value.trim().toLowerCase();
    if (consensusInput === 'revote') {
        startEstimation();
    } else if (consensusInput === 'split') {
        alert('La historia debe estar dividida. Agregue nuevas historias manualmente.');
        document.getElementById('resultsArea').style.display = 'none';
    } else {
        const consensus = parseFloat(consensusInput);
        if (FIBONACCI.includes(consensus)) {
            finalEstimates[story] = consensus;
            updateStoryList();
            updateFinalEstimates();
            document.getElementById('resultsArea').style.display = 'none';
            alert(`Concenso: ${consensus} SP para '${story}'`);
        } else {
            alert('Introduzca un número de Fibonacci válido o "votar de nuevo"/"dividir".');
        }
    }
    document.getElementById('consensusInput').value = '';
}