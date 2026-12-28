package com.astra.github.application.service;

import com.astra.github.application.port.in.ChangeGitHubVisibilityUseCase;
import com.astra.github.application.port.in.DisconnectGitHubUseCase;
import com.astra.github.application.port.out.DeleteGitHubDataPort;
import com.astra.github.application.port.out.LoadConnectionPort;
import com.astra.github.application.port.out.RevokeAuthorizationPort;
import com.astra.github.application.port.out.UpdateConnectionPort;
import com.astra.github.domain.GitHubConnection;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class ManageConnectionService implements ChangeGitHubVisibilityUseCase, DisconnectGitHubUseCase {

    private static final Logger log = LoggerFactory.getLogger(ManageConnectionService.class);

    private final LoadConnectionPort loadConnectionPort;
    private final UpdateConnectionPort updateConnectionPort;
    private final DeleteGitHubDataPort deleteGitHubDataPort;
    private final AccessTokens accessTokens;
    private final RevokeAuthorizationPort revokeAuthorizationPort;

    ManageConnectionService(LoadConnectionPort loadConnectionPort, UpdateConnectionPort updateConnectionPort,
                            DeleteGitHubDataPort deleteGitHubDataPort, AccessTokens accessTokens,
                            RevokeAuthorizationPort revokeAuthorizationPort) {
        this.accessTokens = accessTokens;
        this.revokeAuthorizationPort = revokeAuthorizationPort;
        this.loadConnectionPort = loadConnectionPort;
        this.updateConnectionPort = updateConnectionPort;
        this.deleteGitHubDataPort = deleteGitHubDataPort;
    }

    @Override
    @Transactional
    public void change(UUID userId, boolean visibleToFriends) {
        GitHubConnection connection = Connections.require(loadConnectionPort, userId);
        connection.changeVisibility(visibleToFriends);
        updateConnectionPort.update(connection);
    }

    @Override
    @Transactional
    public void disconnect(UUID userId) {
        loadConnectionPort.loadByUser(userId).ifPresent(this::revoke);
        deleteGitHubDataPort.deleteAllFor(userId);
    }

    private void revoke(GitHubConnection connection) {
        try {
            revokeAuthorizationPort.revoke(accessTokens.validFor(connection));
        } catch (RuntimeException e) {
            log.warn("GitHub authorization not revoked for user {}", connection.getUserId(), e);
        }
    }
}
