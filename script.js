let map = L.map('map').setView([22.57,88.36],11);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png')
.addTo(map);

let markers = [];
let heatLayer;
let chart;
let heatEnabled = false;
let drawnLayer;

const drawControl = new L.Control.Draw({
    draw: {
        rectangle:true,
        polygon:false,
        circle:false,
        marker:false,
        polyline:false
    }
});
map.addControl(drawControl);

map.on(L.Draw.Event.CREATED, function(e){
    if(drawnLayer) map.removeLayer(drawnLayer);
    drawnLayer = e.layer;
    map.addLayer(drawnLayer);
    filterArea();
});

function loadData(){
    fetch("http://localhost:5000/api/trees")
    .then(res=>res.json())
    .then(data=>{
        renderData(data);
    });
}

function renderData(data){

    markers.forEach(m=>map.removeLayer(m));
    markers=[];

    if(heatLayer) map.removeLayer(heatLayer);

    let heatData=[];
    let low=0, medium=0, high=0;

    data.forEach(tree=>{

        if(drawnLayer){
            if(!drawnLayer.getBounds().contains([tree.lat,tree.lng])) return;
        }

        let color = tree.riskLevel==="Low"?"green":
                    tree.riskLevel==="Medium"?"orange":"red";

        let marker = L.circleMarker([tree.lat,tree.lng],{
            radius:6,
            color:color
        }).addTo(map)
        .bindPopup(`
            <b>${tree.id}</b><br>
            Score: ${tree.healthScore}<br>
            Risk: ${tree.riskLevel}<br>
            Moisture: ${tree.moisture}<br>
            AQI: ${tree.aqi}
        `);

        markers.push(marker);
        heatData.push([tree.lat,tree.lng,0.5]);

        if(tree.riskLevel==="Low") low++;
        else if(tree.riskLevel==="Medium") medium++;
        else high++;
    });

    if(heatEnabled){
        heatLayer = L.heatLayer(heatData,{radius:25}).addTo(map);
    }

    document.getElementById("total").innerText = markers.length;
    document.getElementById("low").innerText = low;
    document.getElementById("medium").innerText = medium;
    document.getElementById("high").innerText = high;

    if(high>0){
        document.getElementById("alertBox").style.display="block";
        document.getElementById("alertBox").innerText=
        "🚨 "+high+" High Risk Trees Detected";
    }else{
        document.getElementById("alertBox").style.display="none";
    }

    if(!chart){
        chart = new Chart(document.getElementById("chart"),{
            type:"doughnut",
            data:{
                labels:["Low","Medium","High"],
                datasets:[{data:[low,medium,high]}]
            }
        });
    }else{
        chart.data.datasets[0].data=[low,medium,high];
        chart.update();
    }
}

function toggleHeat(){
    heatEnabled=!heatEnabled;
    loadData();
}

function clearSelection(){
    if(drawnLayer) map.removeLayer(drawnLayer);
    drawnLayer=null;
    loadData();
}

function filterArea(){
    loadData();
}

loadData();
setInterval(loadData,15000);
