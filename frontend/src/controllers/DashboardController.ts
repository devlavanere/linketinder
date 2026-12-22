import type { ICandidato, IVaga, IEmpresa } from '../models';
import type { ICrudService } from '../services/interfaces/ICrudService';
import type { IAuthService } from '../services/interfaces/IAuthService';
import { RecrutadorApiService } from '../services/RecrutadorApiService';
import { MatchApiService } from '../services/MatchApiService';
import { AfinidadeService } from '../services/AfinidadeService';
import Chart from 'chart.js/auto';

export class DashboardController {
    private authService: IAuthService;
    private empresaService: ICrudService<IEmpresa>;
    private candidatoService: ICrudService<ICandidato>;
    private vagaService: ICrudService<IVaga>;
    private recrutadorService: RecrutadorApiService;
    private matchService: MatchApiService;
    private afinidadeService: AfinidadeService;

    constructor(
        authService: IAuthService,
        empresaService: ICrudService<IEmpresa>,
        candidatoService: ICrudService<ICandidato>,
        vagaService: ICrudService<IVaga>,
        recrutadorService: RecrutadorApiService,
        matchService: MatchApiService,
        afinidadeService: AfinidadeService
    ) {
        this.authService = authService;
        this.empresaService = empresaService;
        this.candidatoService = candidatoService;
        this.vagaService = vagaService;
        this.recrutadorService = recrutadorService;
        this.matchService = matchService;
        this.afinidadeService = afinidadeService;
    }

    async iniciar() {
        const currentUser = this.authService.getCurrentUser();

        if (!currentUser || currentUser.tipo !== 'empresa') {
            alert('Acesso negado. Faça login como Empresa!');
            window.location.href = '/login.html';
            return;
        }

        const idEmpresa = Number(currentUser.id);
        this.configurarAcoesGlobais(currentUser.id, idEmpresa);
        this.configurarFormularioVaga(currentUser.id);

        const minhasVagas = await this.carregarVagasDaEmpresa(currentUser.id);
        const skillsEmpresa = this.afinidadeService
            .extrairCompetenciasPorEmpresa(minhasVagas)
            .get(currentUser.id) ?? [];

        const candidatos = await this.renderizarCandidatos(skillsEmpresa);
        this.renderizarGrafico(candidatos);
        this.renderizarVagas(minhasVagas);

        await Promise.all([
            this.renderizarMatches(idEmpresa),
            Number.isNaN(idEmpresa) ? Promise.resolve() : this.carregarRecrutadores(idEmpresa)
        ]);
    }

    private async carregarVagasDaEmpresa(empresaId: string): Promise<IVaga[]> {
        try {
            const todasVagas = await this.vagaService.listar();
            return todasVagas.filter(v => v.idEmpresa === empresaId);
        } catch (erro) {
            console.error('Erro ao carregar vagas da empresa:', erro);
            return [];
        }
    }

    private async renderizarCandidatos(skillsEmpresa: string[]): Promise<ICandidato[]> {
        const gridCandidatos = document.getElementById('lista-candidatos');
        try {
            const candidatos = await this.candidatoService.listar();

            if (gridCandidatos) {
                if (candidatos.length === 0) {
                    gridCandidatos.innerHTML = '<p>Nenhum candidato cadastrado ainda.</p>';
                } else {
                    const candidatosComAfinidade = candidatos
                        .map(candidato => ({
                            candidato,
                            afinidade: this.afinidadeService.calcular(candidato.competencias, skillsEmpresa)
                        }))
                        .sort((a, b) => b.afinidade - a.afinidade);

                    gridCandidatos.innerHTML = candidatosComAfinidade.map(({ candidato, afinidade }) => {
                        const tagsHTML = candidato.competencias.map(comp => `<span class="tag">${comp}</span>`).join('');
                        const nivel = this.afinidadeService.obterNivel(afinidade);
                        const avisoSemVagas = skillsEmpresa.length === 0
                            ? '<small style="color: #6c757d;">Publique uma vaga com competências para calcular afinidade.</small>'
                            : '';

                        return `
                            <div class="card" title="Resumo Profissional:\n${candidato.descricao}\n\nAfinidade com sua empresa: ${afinidade}%\nOBS: A identidade será revelada apenas após o Match!">
                                <h3>Candidato Anônimo</h3>

                                <div class="afinidade-box">
                                    <div class="afinidade-header">
                                        <span>Afinidade com sua empresa</span>
                                        <span class="afinidade-badge afinidade-${nivel}">${afinidade}%</span>
                                    </div>
                                    <div class="afinidade-barra">
                                        <div class="afinidade-preenchimento afinidade-${nivel}" style="width: ${afinidade}%;"></div>
                                    </div>
                                    ${avisoSemVagas}
                                </div>

                                <p>${candidato.descricao}</p>
                                <div class="tags">${tagsHTML}</div>
                                <button class="btn" style="margin-top: 15px;" onclick="curtirCandidato('${candidato.id}')">
                                    Curtir Perfil
                                </button>
                            </div>
                        `;
                    }).join('');
                }
            }
            return candidatos;
        } catch (erro) {
            console.error('Erro ao carregar candidatos:', erro);
            if (gridCandidatos) {
                gridCandidatos.innerHTML = '<p>Erro ao carregar candidatos do servidor.</p>';
            }
            return [];
        }
    }

    private async renderizarMatches(idEmpresa: number) {
        const container = document.getElementById('lista-matches-empresa');
        if (!container) return;

        try {
            const matches = await this.matchService.listarMatchesEmpresa(idEmpresa);

            if (matches.length === 0) {
                container.innerHTML = '<p>Nenhum match confirmado ainda.</p>';
                return;
            }

            container.innerHTML = matches.map(m => `
                <div class="card" style="border-left: 5px solid #28a745; background: #f4fbf6;">
                    <div style="color: #28a745; font-weight: bold; font-size: 12px;">MATCH — Vaga: ${m.tituloVaga}</div>
                    <h3>${m.nomeCandidato}</h3>
                    <p><strong>E-mail:</strong> ${m.emailCandidato}</p>
                    <p>${m.descricaoCandidato}</p>
                </div>
            `).join('');
        } catch (erro) {
            console.error('Erro ao carregar matches da empresa:', erro);
            container.innerHTML = '<p>Erro ao carregar matches.</p>';
        }
    }

    private async carregarRecrutadores(idEmpresa: number) {
        const gridRecrutadores = document.getElementById('recrutadores-grid');
        if (!gridRecrutadores) return;

        try {
            const recrutadores = await this.recrutadorService.listarPorEmpresa(idEmpresa);

            if (recrutadores.length === 0) {
                gridRecrutadores.innerHTML = '<p>Você ainda não cadastrou recrutadores.</p>';
            } else {
                gridRecrutadores.innerHTML = recrutadores.map(recrutador => `
                    <div class="card">
                        <h3>${recrutador.nome}</h3>
                        <p><strong>Área de Recrutamento:</strong> ${recrutador.areaRecrutamento}</p>
                        <p>${recrutador.descricao}</p>
                        <button class="btn-delete" style="margin-top: 10px;" onclick="deletarRecrutador(${recrutador.id})">
                            Remover
                        </button>
                    </div>
                `).join('');
            }
        } catch (erro) {
            console.error('Erro ao carregar recrutadores:', erro);
            gridRecrutadores.innerHTML = '<p>Erro ao carregar lista de recrutadores.</p>';
        }
    }

    private renderizarVagas(minhasVagas: IVaga[]) {
        const gridVagasProprias = document.getElementById('lista-vagas-proprias');
        if (!gridVagasProprias) return;

        if (minhasVagas.length === 0) {
            gridVagasProprias.innerHTML = '<p>Você ainda não publicou nenhuma vaga.</p>';
            return;
        }

        gridVagasProprias.innerHTML = minhasVagas.map(vaga => `
            <div style="background: #f8f9fa; padding: 15px; margin-bottom: 10px; border-radius: 5px; border-left: 4px solid #dc3545;">
                <h4 style="margin: 0 0 6px 0;">${vaga.titulo} <small style="color: #666;">(${vaga.local ?? 'Remoto'})</small></h4>
                <p style="margin: 0 0 10px 0; font-size: 14px;">${vaga.descricao}</p>
                <button onclick="deletarMinhaVaga('${vaga.id}')" class="btn-delete">Apagar Vaga</button>
            </div>
        `).join('');
    }

    private renderizarGrafico(candidatos: ICandidato[]) {
        const ctx = document.getElementById('graficoCompetencias') as HTMLCanvasElement;

        if (ctx && candidatos.length > 0) {
            const contagem: Record<string, number> = {};
            candidatos.forEach(c => c.competencias.forEach(skill => {
                contagem[skill] = (contagem[skill] || 0) + 1;
            }));

            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: Object.keys(contagem),
                    datasets: [{
                        label: 'Candidatos com esta habilidade',
                        data: Object.values(contagem),
                        backgroundColor: 'rgba(40, 167, 69, 0.5)',
                        borderColor: 'rgba(40, 167, 69, 1)',
                        borderWidth: 1
                    }]
                },
                options: { scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
            });
        }
    }

    private configurarFormularioVaga(empresaId: string) {
        const formVaga = document.getElementById('formVaga') as HTMLFormElement;
        if (formVaga) {
            formVaga.addEventListener('submit', async (event) => {
                event.preventDefault();
                const arrayComp = (document.getElementById('competenciasVaga') as HTMLInputElement).value
                    .split(',')
                    .map(c => c.trim())
                    .filter(Boolean);

                const novaVaga: IVaga = {
                    id: '',
                    idEmpresa: empresaId,
                    titulo: (document.getElementById('tituloVaga') as HTMLInputElement).value,
                    local: (document.getElementById('localVaga') as HTMLInputElement).value,
                    descricao: (document.getElementById('descricaoVaga') as HTMLTextAreaElement).value,
                    competencias: arrayComp
                };

                try {
                    await this.vagaService.adicionar(novaVaga);
                    alert('Vaga publicada com sucesso!');
                    window.location.reload();
                } catch (erro) {
                    const mensagem = erro instanceof Error ? erro.message : 'Erro ao publicar vaga.';
                    alert(`Erro: ${mensagem}`);
                }
            });
        }
    }

    private configurarAcoesGlobais(empresaId: string, idEmpresaNum: number) {
        const win = window as unknown as Record<string, unknown>;

        win.curtirCandidato = async (idCandidatoStr: string) => {
            try {
                const resposta = await this.matchService.empresaCurteCandidato(idEmpresaNum, Number(idCandidatoStr));
                alert(resposta.mensagem);
                if (resposta.match) {
                    await this.renderizarMatches(idEmpresaNum);
                }
            } catch (erro) {
                const mensagem = erro instanceof Error ? erro.message : 'Erro ao curtir candidato.';
                alert(`Erro: ${mensagem}`);
            }
        };

        win.deletarRecrutador = async (idRecrutador: number) => {
            if (confirm('Tem certeza que deseja remover este recrutador?')) {
                try {
                    await this.recrutadorService.deletar(idRecrutador);
                    await this.carregarRecrutadores(idEmpresaNum);
                } catch (erro) {
                    const mensagem = erro instanceof Error ? erro.message : 'Erro ao remover recrutador.';
                    alert(`Erro: ${mensagem}`);
                }
            }
        };

        win.deletarMinhaVaga = async (id: string) => {
            if (confirm('Tem certeza que deseja apagar esta vaga?')) {
                try {
                    await this.vagaService.deletar(id);
                    window.location.reload();
                } catch (erro) {
                    const mensagem = erro instanceof Error ? erro.message : 'Erro ao apagar vaga.';
                    alert(`Erro: ${mensagem}`);
                }
            }
        };

        win.deletarMinhaConta = async () => {
            if (confirm('Tem certeza que deseja encerrar a conta da sua empresa? Isso apagará suas vagas.')) {
                try {
                    await this.empresaService.deletar(empresaId);
                    this.authService.logout();
                    window.location.href = '/index.html';
                } catch (erro) {
                    const mensagem = erro instanceof Error ? erro.message : 'Erro ao excluir conta.';
                    alert(`Erro: ${mensagem}`);
                }
            }
        };

        win.fazerLogout = () => {
            this.authService.logout();
            window.location.href = '/login.html';
        };
    }
}
