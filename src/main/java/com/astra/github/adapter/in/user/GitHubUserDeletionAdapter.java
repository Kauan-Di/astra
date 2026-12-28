package com.astra.github.adapter.in.user;

import com.astra.github.application.port.in.DisconnectGitHubUseCase;
import com.astra.user.application.port.out.BeforeUserDeletionPort;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
class GitHubUserDeletionAdapter implements BeforeUserDeletionPort {

    private final DisconnectGitHubUseCase disconnectGitHubUseCase;

    GitHubUserDeletionAdapter(DisconnectGitHubUseCase disconnectGitHubUseCase) {
        this.disconnectGitHubUseCase = disconnectGitHubUseCase;
    }

    @Override
    public void beforeDeletion(UUID userId) {
        disconnectGitHubUseCase.disconnect(userId);
    }
}
