import type { IVaga, ICandidato } from '../models';
import type { ICrudService } from '../services/interfaces/ICrudService';
import type { IAuthService } from '../services/interfaces/IAuthService';
import { MatchApiService } from '../services/MatchApiService';

export class VagasController {
    private vagaService: ICrudService<IVaga>;
    private authService: IAuthService;
    private candidatoService: ICrudService<ICandidato>;
    private matchService: MatchApiService;

    constructor(
        vagaService: ICrudService<IVaga>,
        authService: IAuthService,
        candidatoService: ICrudService<ICandidato>,
        matchService: MatchApiService
    ) {
        this.vagaService = vagaService;
        this.authService = authService;
        this.candidatoService = candidatoService;
        this.matchService = matchService;
    }

    async iniciar() {
        const currentUser = this.authService.getCurrentUser();

        if (!currentUser || currentUser.tipo !== 'candidato') {
            alert('Acesso negado. Faça login como Candidato!');
            window.location.href = '/login.html';
            return;
        }

        const idCandidato = Number(currentUser.id);
        this.configurarAcoesGlobais(currentUser.id, idCandidato);

        await Promise.all([
            this.renderizarMatches(idCandidato),
            this.renderizarVagas()
        ]);
    }

    private async renderizarMatches(idCandidato: number) {
        const container = document.getElementById('lista-matches-candidato');
        if (!container) return;

        try {
            const matches = await this.matchService.listarMatchesCandidato(idCandidato);

            if (matches.length === 0) {
                container.innerHTML = '<p>Nenhum match confirmado ainda. Curta vagas abaixo!</p>';
                return;
            }

            container.innerHTML = matches.map(m => `
                <div class="card-vaga" style="border-left-color: #28a745; background: #f4fbf6;">
                    <div style="color: #28a745; font-weight: bold; margin-bottom: 5px;">MATCH CONFIRMADO</div>
                    <h3>${m.tituloVaga} — ${m.nomeEmpresa}</h3>
                    <p><strong>Contato RH:</strong> ${m.emailEmpresa}</p>
                    <p>${m.descricaoEmpresa}</p>
                </div>
            `).join('');
        } catch (erro) {
            console.error('Erro ao carregar matches:', erro);
            container.innerHTML = '<p>Erro ao carregar matches.</p>';
        }
    }

    private async renderizarVagas() {
        const gridContainer = document.getElementById('lista-vagas');
        if (!gridContainer) return;

        try {
            const vagas = await this.vagaService.listar();

            if (vagas.length === 0) {
                gridContainer.innerHTML = '<p>Nenhuma vaga publicada no momento. Volte mais tarde!</p>';
                return;
            }

            gridContainer.innerHTML = vagas.map(vaga => {
                const tagsHTML = vaga.competencias.map(comp => `<span class="tag">${comp}</span>`).join('');

                return `
                    <div class="card-vaga" title="Detalhes da Vaga:\n${vaga.descricao}\n\nLocal: ${vaga.local ?? 'Remoto'}\nObs: A empresa será revelada apenas após o Match!">
                        <div class="empresa-anonima">🏢 Empresa Confidencial</div>
                        <h3>${vaga.titulo}</h3>
                        <p><strong>Local:</strong> ${vaga.local ?? 'Remoto'}</p>
                        <p>${vaga.descricao}</p>
                        <div class="tags">${tagsHTML}</div>

                        <button class="btn-match" onclick="curtirVaga('${vaga.id}')">
                            Tenho Interesse
                        </button>
                    </div>
                `;
            }).join('');
        } catch (erro) {
            console.error('Erro ao carregar vagas:', erro);
            gridContainer.innerHTML = '<p>Erro ao carregar vagas do servidor.</p>';
        }
    }

    private configurarAcoesGlobais(candidatoId: string, idCandidatoNum: number) {
        (window as unknown as Record<string, unknown>).curtirVaga = async (idVagaStr: string) => {
            try {
                const resposta = await this.matchService.candidatoCurteVaga(idCandidatoNum, Number(idVagaStr));
                alert(resposta.mensagem);
                if (resposta.match) {
                    await this.renderizarMatches(idCandidatoNum);
                }
            } catch (erro) {
                const mensagem = erro instanceof Error ? erro.message : 'Erro ao registrar interesse.';
                alert(`Erro: ${mensagem}`);
            }
        };

        (window as unknown as Record<string, unknown>).deletarMinhaConta = async () => {
            if (confirm('Tem certeza que deseja excluir seu perfil de candidato?')) {
                try {
                    await this.candidatoService.deletar(candidatoId);
                    this.authService.logout();
                    window.location.href = '/index.html';
                } catch (erro) {
                    const mensagem = erro instanceof Error ? erro.message : 'Erro ao excluir conta.';
                    alert(`Erro: ${mensagem}`);
                }
            }
        };

        (window as unknown as Record<string, unknown>).fazerLogout = () => {
            this.authService.logout();
            window.location.href = '/login.html';
        };
    }
}