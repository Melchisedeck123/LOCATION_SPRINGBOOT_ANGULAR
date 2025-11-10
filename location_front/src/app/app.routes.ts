import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Register } from './register/register';
import { Terms } from './register/terms/terms';
import { UserLayout } from './user-layout/user-layout';
import { Dashboard } from './user/dashboard/dashboard';
import { Equipments } from './user/equipments/equipments';
import { Rental } from './user/rental/rental';
import { AdminLayout } from './admin-layout/admin-layout';
import { DashboardAdmin } from './admin/dashboard-admin/dashboard-admin';
import { CategoriesAdmin } from './admin/categories-admin/categories-admin';
import { EquipmentsAdmin } from './admin/equipments-admin/equipments-admin';
import { RentalsAdmin } from './admin/rentals-admin/rentals-admin';
import { userGuard } from './login/guard/user.guard';
import { adminGuard } from './login/guard/admin.guard';
import { Rentals } from './user/rentals/rentals';
import { UserComponent } from './user/user/user';
import { Users } from './admin/users/users';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'terms', component: Terms },
    { 
        path: 'user' ,
        component: UserLayout,
        canMatch: [userGuard],
        children: [
            { path: 'dashboard', component: Dashboard },
            { path: 'equipments', component: Equipments },
            { path: 'user', component: UserComponent },
            { path: 'rentals', component: Rental },
            { path: 'rentals/new', component: Rentals },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    {
        path: 'admin',
        component: AdminLayout,
        canMatch: [adminGuard],
        children: [
            { path: 'dashboard', component: DashboardAdmin },
            { path: 'categories', component: CategoriesAdmin },
            { path: 'equipments', component: EquipmentsAdmin },
            { path: 'user', component: Users },
            { path: 'rentals', component: RentalsAdmin },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    { path: '**', component: NotFound }
];
