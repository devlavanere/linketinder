package linketinder.api

import groovy.json.JsonOutput
import groovy.json.JsonSlurper
import linketinder.controller.MatchController

import javax.servlet.annotation.WebServlet
import javax.servlet.http.HttpServlet
import javax.servlet.http.HttpServletRequest
import javax.servlet.http.HttpServletResponse

@WebServlet(name = "CurtidaServlet", urlPatterns = "/api/curtidas")
class CurtidaServlet extends HttpServlet {

    private MatchController matchController

    @Override
    void init() {
        this.matchController = new MatchController()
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
            def dados = new JsonSlurper().parseText(request.getReader().getText())
            String tipo = dados.tipo?.toString()
            boolean isMatch = false

            if (tipo == "candidato") {
                isMatch = matchController.candidatoCurteVaga(dados.idCandidato as int, dados.idVaga as int)
            } else if (tipo == "empresa") {
                if (dados.idRecrutador) {
                    isMatch = matchController.recrutadorCurteCandidato(dados.idRecrutador as int, dados.idCandidato as int)
                } else {
                    isMatch = matchController.empresaCurteCandidato(dados.idEmpresa as int, dados.idCandidato as int)
                }
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
                response.getWriter().write(JsonOutput.toJson([erro: "Campo 'tipo' deve ser 'candidato' ou 'empresa'."]))
                return
            }

            response.setStatus(HttpServletResponse.SC_CREATED)
            response.getWriter().write(JsonOutput.toJson([
                    match   : isMatch,
                    mensagem: isMatch ? "IT'S A MATCH! Interesse mútuo confirmado." : "Curtida registrada com sucesso!"
            ]))
        } catch (Exception e) {
            e.printStackTrace()
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST)
            response.getWriter().write(JsonOutput.toJson([erro: e.message]))
        }
    }

    private void setAccessControlHeaders(HttpServletResponse response) {
        response.setHeader("Access-Control-Allow-Origin", "*")
        response.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        response.setHeader("Access-Control-Allow-Headers", "Content-Type")
    }
}