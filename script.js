console.log("Let's write some JavaScript");

let currentsong = new Audio();
let currentfol;
let play = document.querySelector("#play");
let songs = [];

async function getsongs(folder) {
    currentfol = folder;
    songs = [];

    let a = await fetch(`http://127.0.0.1:3000/${currentfol}/`);
    let div = document.createElement("div");
    let response = await a.text();
    div.innerHTML = response;

    let as = div.getElementsByTagName("a");

    for (let index = 0; index < as.length; index++) {
        let link = as[index];
        if (link.href && link.href.endsWith(".mp3")) {
            songs.push(link.href.split(`/${currentfol}/`)[1]);
        }
    }

    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
    songUL.innerHTML = "";

    for (const song of songs) {
        songUL.innerHTML += `
            <li>
                <img class="invert" src="music.svg" alt="">
                <div class="info">
                    <div>${song}</div>
                    <div>Supansh</div>
                </div>
                <div class="playnow">
                    <span>Play Now</span>
                    <img src="play.svg" alt="" class="invert">
                </div>
            </li>`;
    }

    // ✅ Attach event listeners to new <li> items after rendering
    Array.from(songUL.getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", () => {
            let track = e.querySelector(".info").firstElementChild.innerHTML;
            console.log("Playing:", track);
            playmusic(track);
        });
    });

    return songs;
}

function formatSeconds(seconds) {
    seconds = Math.floor(seconds);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

const setSong = (track) => {
    currentsong.src = `/${currentfol}/` + track;
    document.querySelector(".songinfo").innerHTML = decodeURI(track);
    document.querySelector(".songtime").innerHTML = "00:00/00:00";
};

const playmusic = (track, pause = false) => {
    currentsong.src = `/${currentfol}/` + track;
    if (!pause) {
        currentsong.play();
        play.src = "pause.svg";
    }

    document.querySelector(".songinfo").innerHTML = decodeURI(track);
    document.querySelector(".songtime").innerHTML = "00:00/00:00";
};

async function displayalbums() {
    let a = await fetch(`http://127.0.0.1:3000/songs/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;
    let anchors = div.getElementsByTagName("a")
    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];


        if (e.href.includes("/songs")) {

            let folder = e.href.split("/").splice(-2)[0]
            let a = await fetch(`http://127.0.0.1:3000/songs/${folder}/info.json`)
            let response = await a.json()
            console.log(response)
            let cardcontainer = document.querySelector(".cardcontainer")
            cardcontainer.innerHTML = cardcontainer.innerHTML + `<div data-folder="${folder}" class="card ">
                        <div class="play">
                            <svg class="play-button" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                                <!-- Green Circle Background -->
                                <circle cx="50" cy="50" r="48" fill="#1DB954" />

                                <!-- Black Play Triangle -->
                                <polygon points="40,30 70,50 40,70" fill="black" />
                            </svg>
                        </div>
                        <img src="/songs/${folder}/cover.jpeg" alt="">
                        <h2>${response.title}</h2>
                        <p>${response.description}</p>
                    </div>`
        }
    }
   
        Array.from(document.getElementsByClassName("card")).forEach(e => {
            e.addEventListener("click", async item => {
                songs = await getsongs(`songs/${item.currentTarget.dataset.folder}`);
            });
        });
    
}

async function main() {
    songs = await getsongs("songs/cs");

    if (songs.length > 0) {
        setSong(songs[0]);
    }

    displayalbums();

    play.addEventListener("click", () => {
        if (currentsong.paused) {
            currentsong.play();
            play.src = "pause.svg";
        } else {
            currentsong.pause();
            play.src = "play.svg";
        }
    });
}

currentsong.addEventListener("timeupdate", () => {
    document.querySelector(".songtime").innerHTML = `${formatSeconds(currentsong.currentTime)} : ${formatSeconds(currentsong.duration)}`;
    document.querySelector(".circle").style.left = ((currentsong.currentTime / currentsong.duration) * 100) + "%";
});

document.querySelector(".seekbar").addEventListener("click", e => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currentsong.currentTime = (currentsong.duration * percent) / 100;
});

document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".leftbox").style.left = "0%";
});
document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".leftbox").style.left = "-120%";
});

let previous = document.querySelector("#previous");
let next = document.querySelector("#next");

previous.addEventListener("click", () => {
    let currentFile = currentsong.src.split("/").pop();
    let currentIndex = songs.indexOf(currentFile);

    if (currentIndex > 0) {
        currentIndex--;
        playmusic(songs[currentIndex]);
    }
});

next.addEventListener("click", () => {
    let currentFile = currentsong.src.split("/").pop();
    let currentIndex = songs.indexOf(currentFile);

    if (currentIndex < songs.length - 1) {
        currentIndex++;
        playmusic(songs[currentIndex]);
    }
});

document.querySelector(".range input").addEventListener("change", (e) => {
    currentsong.volume = parseInt(e.target.value) / 100;
});

document.querySelector(".volume-icon").addEventListener("click", () => {
    const range = document.querySelector(".range");
    range.style.display = (range.style.display === "none" || range.style.display === "") ? "block" : "none";
});





main();