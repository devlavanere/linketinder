package linketinder.api

import groovy.json.JsonSlurper
import groovy.json.JsonOutput
import javax.servlet.annotation.WebServlet
import javax.servlet.http.HttpServlet
import javax.servlet.http.HttpServletRequest
import javax.servlet.http.HttpServletResponse

import linketinder.controller.VagaController
import linketinder.model.Vaga
import linketinder.model.Competencia

@WebServlet(name = "VagaServlet", urlPatterns = "/api/vagas")
class VagaServlet extends HttpServlet {

    private VagaController vagaController

    @Override
    void init() {
        this.vagaController = new VagaController()
    }

    @Override
    protected void doOptions(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setStatus(HttpServletResponse.SC_NO_CONTENT)
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        request.setCharacterEncoding("UTF-8")
        response.setContentType("application/json")
        response.setCharacterEncoding("UTF-8")

        try {
            String jsonRecebido = request.getReader().getText()
            println "\n---> [Servlet] JSON Recebido em /api/vagas:"
            println jsonRecebido

            def parser = new JsonSlurper()
            def dados = parser.parseText(jsonRecebido)

            Vaga novaVaga = new Vaga()
            novaVaga.idEmpresa = dados.idEmpresa as Integer
            novaVaga.nome = dados.titulo
            novaVaga.descricao = dados.descricao
            novaVaga.local = dados.local

            if (dados.competencias) {
                dados.competencias.each { skill ->
                    novaVaga.competencias.add(new Competencia(nome: skill.toString()))
                }
            }

            boolean sucesso = vagaController.cadastrar(novaVaga)

            if (sucesso) {
                response.setStatus(HttpServletResponse.SC_CREATED)
                response.getWriter().write(JsonOutput.toJson([
                        id      : novaVaga.id,
                        mensagem: "Vaga cadastrada via Servlet com sucesso!"
                ]))
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
                response.getWriter().write(JsonOutput.toJson([erro: "Falha na validacao das regras de negócio para Vagas."]))
            }

        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR)
            response.getWriter().write(JsonOutput.toJson([erro: "Erro interno no Servlet: " + e.message]))
        }
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setContentType("application/json")
        response.setCharacterEncoding("UTF-8")

        try {
            def vagas = vagaController.listar()

            def resposta = vagas.collect { v ->
                [
                        id          : v.id,
                        idEmpresa   : v.idEmpresa,
                        titulo      : v.nome,
                        descricao   : v.descricao,
                        local       : v.local,
                        competencias: v.competencias?.collect { it.nome } ?: []
                ]
            }

            response.setStatus(HttpServletResponse.SC_OK)
            response.getWriter().write(JsonOutput.toJson(resposta))

        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR)
            response.getWriter().write(JsonOutput.toJson([erro: "Erro ao listar Vagas: " + e.message]))
        }
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) {
        setAccessControlHeaders(response)
        response.setContentType("application/json")
        response.setCharacterEncoding("UTF-8")

        try {
            String idStr = request.getParameter("id")
            if (!idStr) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
                response.getWriter().write(JsonOutput.toJson([erro: "Parâmetro 'id' da vaga é obrigatório."]))
                return
            }

            boolean sucesso = vagaController.deletar(idStr as int)
            if (sucesso) {
                response.setStatus(HttpServletResponse.SC_NO_CONTENT)
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
                response.getWriter().write(JsonOutput.toJson([erro: "Vaga não encontrada para exclusão."]))
            }
        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR)
            response.getWriter().write(JsonOutput.toJson([erro: "Erro ao deletar vaga: " + e.message]))
        }
    }

    private void setAccessControlHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*")
        response.setHeader("Access-Control-Allow-Methods", "POST, GET, DELETE, OPTIONS")
        response.setHeader("Access-Control-Allow-Headers", "Content-Type")
    }
}