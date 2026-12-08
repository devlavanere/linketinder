import type { ICandidato } from '../models';
import { RegexValidator } from '../validators/RegexValidator';
import { DocumentValidator } from '../validators/DocumentValidator';
import type { ICrudService } from '../services/interfaces/ICrudService';
import { CompetenciaApiService } from '../services/CompetenciaApiService';

export class CadastroCandidatoController {
    private candidatoService: ICrudService<ICandidato>;
    private competenciaService: CompetenciaApiService;

    constructor(
        service: ICrudService<ICandidato>,
        competenciaService: CompetenciaApiService
    ) {
        this.candidatoService = service;
        this.competenciaService = competenciaService;
    }

    async iniciar() {
        await this.mostrarCompetencias();
        this.configurarFormulario();
    }

    private async mostrarCompetencias() {
        const container = document.getElementById('competencias-existentes');
        if (!container) return;

        try {
            const existentes = await this.competenciaService.listar();
            if (existentes.length === 0) {
                container.innerHTML = '<span style="color: #666; font-size: 13px;">Nenhuma competência cadastrada ainda. Digite abaixo.</span>';
                return;
            }

            container.innerHTML = existentes.map(comp => `
                <label style="display: inline-flex; align-items: center; gap: 5px; font-weight: normal; background: #e9ecef; padding: 4px 10px; border-radius: 12px; cursor: pointer;">
                    <input type="checkbox" name="competenciaExistente" value="${comp.nome}">
                    ${comp.nome}
                </label>
            `).join('');
        } catch (erro) {
            console.error('Erro ao carregar competências:', erro);
            container.innerHTML = '<span style="color: #dc3545; font-size: 13px;">Não foi possível carregar competências existentes.</span>';
        }
    }

    private configurarFormulario() {
        const form = document.getElementById('formCandidato') as HTMLFormElement;

        if (form) {
            form.addEventListener('submit', async (event) => {
                event.preventDefault();

                const nome = (document.getElementById('nome') as HTMLInputElement).value;
                const email = (document.getElementById('email') as HTMLInputElement).value;
                const senha = (document.getElementById('senha') as HTMLInputElement).value;
                const cpf = (document.getElementById('cpf') as HTMLInputElement).value;
                const dataNascimento = (document.getElementById('dataNascimento') as HTMLInputElement).value;
                const pais = (document.getElementById('pais') as HTMLInputElement).value;
                const estado = (document.getElementById('estado') as HTMLInputElement).value;
                const cep = (document.getElementById('cep') as HTMLInputElement).value;
                const descricao = (document.getElementById('descricao') as HTMLTextAreaElement).value;
                const competenciasInput = (document.getElementById('competencias') as HTMLInputElement).value.trim();

                if (!RegexValidator.nome(nome)) return alert('Erro: O nome deve conter nome e sobrenome.');
                if (!RegexValidator.email(email)) return alert('Erro: E-mail com formato inválido.');
                if (senha.length < 6) return alert('Erro: A senha deve ter pelo menos 6 caracteres.');
                if (!DocumentValidator.cpf(cpf)) return alert('Erro: CPF inválido.');
                if (!dataNascimento) return alert('Erro: Informe a data de nascimento.');
                if (!RegexValidator.cep(cep)) return alert('Erro: O CEP deve estar no formato 00000-000.');
                if (competenciasInput && !RegexValidator.tags(competenciasInput)) {
                    return alert('Erro: As competências manuais devem ser separadas por vírgula.');
                }

                const selecionadas = Array.from(
                    document.querySelectorAll<HTMLInputElement>('input[name="competenciaExistente"]:checked')
                ).map(el => el.value);

                const manuais = competenciasInput
                    ? competenciasInput.split(',').map(skill => skill.trim()).filter(Boolean)
                    : [];

                const todasCompetencias = Array.from(new Set([...selecionadas, ...manuais]));

                if (todasCompetencias.length === 0) {
                    return alert('Erro: Selecione ou digite pelo menos uma competência.');
                }

                if (!this.validarMaiorIdade(dataNascimento)) {
                    return alert('Erro: O candidato deve ter pelo menos 18 anos.');
                }

                const novoCandidato: ICandidato = {
                    id: '',
                    nome,
                    email,
                    senha,
                    cpf,
                    dataNascimento,
                    pais,
                    estado,
                    cep,
                    descricao,
                    competencias: []
                };

                try {
                    const idGerado = await this.candidatoService.adicionar(novoCandidato);

                    await this.competenciaService.vincularAoCandidato({
                        idCandidato: typeof idGerado === 'number' ? idGerado : undefined,
                        email: email.trim(),
                        competencias: todasCompetencias
                    });

                    alert('Candidato e competências cadastrados com sucesso!');
                    window.location.href = '/login.html';
                } catch (erro) {
                    const mensagem = erro instanceof Error ? erro.message : 'Erro ao cadastrar candidato.';
                    alert(`Erro: ${mensagem}`);
                }
            });
        }
    }

    private validarMaiorIdade(dataNascimento: string): boolean {
        const nascimento = new Date(dataNascimento);
        const hoje = new Date();
        let idade = hoje.getFullYear() - nascimento.getFullYear();
        const mesDif = hoje.getMonth() - nascimento.getMonth();
        if (mesDif < 0 || (mesDif === 0 && hoje.getDate() < nascimento.getDate())) {
            idade--;
        }
        return idade >= 18;
    }
}