package com.astra.user.application.service;

import com.astra.user.application.port.in.DeleteUserUseCase;
import com.astra.user.application.port.out.BeforeUserDeletionPort;
import com.astra.user.application.port.out.DeleteUserPort;
import com.astra.user.application.port.out.LoadUserPort;
import com.astra.user.domain.User;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class DeleteUserService implements DeleteUserUseCase {

    private final LoadUserPort loadUserPort;
    private final DeleteUserPort deleteUserPort;

    private final List<BeforeUserDeletionPort> beforeUserDeletionPorts;

    DeleteUserService(LoadUserPort loadUserPort, DeleteUserPort deleteUserPort,
                      List<BeforeUserDeletionPort> beforeUserDeletionPorts) {
        this.beforeUserDeletionPorts = beforeUserDeletionPorts;
        this.loadUserPort = loadUserPort;
        this.deleteUserPort = deleteUserPort;
    }

    @Override
    @Transactional
    public void delete(UUID actorId, UUID targetId) {
        User actor = OwnedUser.actor(loadUserPort, actorId);
        User target = actorId.equals(targetId) ? actor : OwnedUser.target(loadUserPort, targetId);
        actor.checkCanDelete(target);
        beforeUserDeletionPorts.forEach(port -> port.beforeDeletion(targetId));
        deleteUserPort.delete(targetId);
    }
}
