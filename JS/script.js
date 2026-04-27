    let chart;

    function toggleInss() {
        const tipo = document.getElementById("tipoInss").value;
        document.getElementById("campoManual").style.display = (tipo === "manual") ? "block" : "none";
    }

    function formatar(valor) {
        return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function calcular() {
        const nome = document.getElementById("nome").value || "Não informado";
        const sa = parseFloat(document.getElementById("salario").value) || 0;
        const de = parseInt(document.getElementById("dependentes").value) || 0;
        const pa = parseFloat(document.getElementById("pensao").value) || 0;
        const tipoInss = document.getElementById("tipoInss").value;
        
        let erroText = document.getElementById("erro");
        erroText.innerText = "";

        if (sa <= 0) {
            erroText.innerText = "Informe um salário válido.";
            return;
        }

        let inss;
        if (tipoInss === "manual") {
            inss = parseFloat(document.getElementById("inssManual").value) || 0;
        } else {
            if (sa <= 1621) inss = sa * 0.075;
            else if (sa < 2902.84) inss = sa * 0.09 - 24.32;
            else if (sa < 4354.27) inss = sa * 0.12 - 111.4;
            else inss = sa * 0.14 - 198.49;
        }

        if (pa >= sa * 0.37) { erroText.innerText = "PENSÃO MÁXIMA 37%"; return; }
        if (de > 5) { erroText.innerText = "MÁXIMO 5 DEPENDENTES"; return; }

        const valorSimplificado = 607.20;
        const valorDeducoesLegais = inss + (de * 189.59) + pa;
        
        let dmv;
        let tipoDeducao;

        if (valorSimplificado > valorDeducoesLegais) {
            dmv = valorSimplificado;
            tipoDeducao = "Simplificada";
        } else {
            dmv = valorDeducoesLegais;
            tipoDeducao = "Legais";
        }

        let dl = sa - dmv;
        if (dl < 0) dl = 0;

        let tres;
        if (dl <= 2428.8) tres = 0;
        else if (dl < 2826.66) tres = dl * 0.075 - 182.16;
        else if (dl < 3751.06) tres = dl * 0.15 - 394.16;
        else if (dl < 4664.69) tres = dl * 0.225 - 675.49;
        else tres = dl * 0.275 - 908.73;

        let cnrp = sa <= 5000 ? 0 :
                   sa <= 7350.01 ? 978.62 - (0.133145 * sa) : tres;

        let fi = sa < 5000.01 ? 0 :
                 sa <= 7350 ? tres - cnrp : tres;

        fi = Math.max(0, Math.floor(fi * 100) / 100);
        inss = Math.floor(inss * 100) / 100;
        let liquido = sa - inss - fi;

        document.getElementById("res-nome").innerText = nome;
        document.getElementById("res-bruto").innerText = formatar(sa);
        document.getElementById("res-inss").innerText = formatar(inss);
        document.getElementById("res-simplificado").innerText = formatar(valorSimplificado);
        document.getElementById("res-deducao-tipo").innerText = tipoDeducao;
        document.getElementById("res-base").innerText = formatar(dl);
        document.getElementById("res-irrf").innerText = formatar(fi);
        document.getElementById("res-liquido").innerText = formatar(liquido);

        criarGrafico(liquido, inss, fi);
    }

    function criarGrafico(liquido, inss, irrf) {
        let ctx = document.getElementById('grafico').getContext('2d');
        if (chart) chart.destroy();

        chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Líquido', 'INSS', 'IRRF'],
                datasets: [{
                    data: [liquido, inss, irrf],
                    backgroundColor: ['#0004ff', '#2adc51', '#ff08a4'],
                    borderWidth: 0
                }]
            },
            options: {
                plugins: {
                    legend: { 
                        position: 'bottom', 
                        labels: { color: 'white', font: { size: 10, family: 'Roboto' } } 
                    }
                },
                maintainAspectRatio: false
            }
        });
    }