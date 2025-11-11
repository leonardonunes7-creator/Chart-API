document.addEventListener('DOMContentLoaded', () => {

    const ctx = document.getElementById('graficoAPI').getContext('2d');
    const statusEl = document.getElementById('status');
    const refreshButton = document.getElementById('refreshButton');

    // Variável para armazenar a instância do gráfico
    let meuGrafico = null;

    // Define as moedas e suas cores
    const moedas = [
        { id: 'bitcoin', nome: 'Bitcoin (BRL)', cor: '#f9a825' },
        { id: 'ethereum', nome: 'Ethereum (BRL)', cor: '#627eea' }
    ];

    // Função principal para buscar e renderizar os dados
    async function carregarDadosDoGrafico() {
        statusEl.textContent = 'Atualizando dados...';

        try {
            // 1. Cria um array de promessas de busca (fetch)
            const promessasDeBusca = moedas.map(moeda => {
                const apiUrl = `https://api.coingecko.com/api/v3/coins/${moeda.id}/market_chart?vs_currency=brl&days=14&interval=daily`;
                return fetch(apiUrl).then(response => {
                    if (!response.ok) {
                        throw new Error(`Falha ao buscar ${moeda.nome}`);
                    }
                    return response.json();
                });
            });

            // 2. Espera todas as promessas serem resolvidas
            const resultados = await Promise.all(promessasDeBusca);

            // 3. Processa os dados para o formato do Chart.js
            
            // Pega os 'labels' (datas) do primeiro resultado (Bitcoin)
            // Assumimos que os timestamps são os mesmos
            const labels = resultados[0].prices.map(item => {
                const data = new Date(item[0]);
                return data.toLocaleDateString('pt-BR');
            });

            // Cria os 'datasets' para cada moeda
            const datasets = resultados.map((resultado, index) => {
                const moeda = moedas[index];
                const precos = resultado.prices.map(item => item[1]); // Pega os preços

                return {
                    label: moeda.nome,
                    data: precos,
                    borderColor: moeda.cor,
                    backgroundColor: `${moeda.cor}33`, // Cor com 33% de opacidade
                    fill: false, // Pode mudar para 'true' para ter área preenchida
                    tension: 0.1
                };
            });

            // 4. Renderiza o gráfico com os novos dados
            renderizarGrafico(labels, datasets);
            statusEl.textContent = 'Dados atualizados com sucesso!';

        } catch (error) {
            console.error('Falha ao buscar dados:', error);
            statusEl.textContent = 'Erro ao carregar dados.';
            statusEl.style.color = 'red';
        }
    }

    // Função que cria/atualiza o gráfico
    function renderizarGrafico(labels, datasets) {
        
        // !!! IMPORTANTE: Destrói o gráfico antigo antes de criar um novo
        if (meuGrafico) {
            meuGrafico.destroy();
        }

        // Cria a nova instância do gráfico
        meuGrafico = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: datasets // Passa o array de datasets
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        ticks: {
                            // Formata o eixo Y para Reais (BRL)
                            callback: function(value) {
                                return 'R$ ' + value.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
                            }
                        }
                    }
                },
                plugins: {
                    title: {
                        display: false // O título já está no HTML
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            // Formata o tooltip para BRL
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += 'R$ ' + context.parsed.y.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
                                }
                                return label;
                            }
                        }
                    }
                },
                interaction: {
                    mode: 'index',
                    intersect: false,
                }
            }
        });
    }

    // --- Event Listeners ---
    
    // Conecta o botão de atualizar à função de carregar dados
    refreshButton.addEventListener('click', carregarDadosDoGrafico);

    // Carrega os dados na primeira vez que a página abre
    carregarDadosDoGrafico();

});