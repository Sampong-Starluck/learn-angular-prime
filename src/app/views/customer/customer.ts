import {Component, inject, OnInit, ViewChild} from '@angular/core';
import {Table, TableModule} from 'primeng/table';
import {ProductService} from '../../core/service/product.service';
import {SortEvent} from 'primeng/api';
import {ProductModel} from '../../shared/model/product.model';
import {CommonModule} from '@angular/common';
import {Card} from 'primeng/card';
import {Button, ButtonIcon} from 'primeng/button';
import {Toolbar} from 'primeng/toolbar';
import {routes} from '../../app.routes';
import {ActivatedRoute, Router, RouterOutlet} from '@angular/router';
import {InputText} from 'primeng/inputtext';


@Component({
  selector: 'app-customer',
  standalone: true,
  imports: [TableModule, CommonModule, Card, Button, Toolbar, InputText, ButtonIcon],
  templateUrl: './customer.html',
  styleUrl: './customer.css',
  providers: [ProductService]
})
export class Customer implements OnInit {
  @ViewChild('dt') dt!: Table;

  products: ProductModel[] = [];
  initialValue: ProductModel[] = [];
  isSorted: boolean | null = false;

  constructor(private productService: ProductService, private router: Router, private route: ActivatedRoute) {}

  ngOnInit() {
    this.productService.getProducts().then((data) => {
      this.products = data;
      this.initialValue = [...data];
    });
  }

  customSort(event: SortEvent) {
    if (this.isSorted == null) {
      this.isSorted = true;
      this.sortTableData(event);
    } else if (this.isSorted) {
      this.isSorted = false;
      this.sortTableData(event);
    } else {
      this.isSorted = null;
      this.products = [...this.initialValue];
      this.dt.reset();
    }
  }

  sortTableData(event: SortEvent) {
    event.data?.sort((data1: any, data2: any) => {
      let value1 = data1[event.field!!];
      let value2 = data2[event.field!!];
      let result = 0;

      if (value1 == null && value2 != null) result = -1;
      else if (value1 != null && value2 == null) result = 1;
      else if (value1 == null && value2 == null) result = 0;
      else if (typeof value1 === 'string' && typeof value2 === 'string')
        result = value1.localeCompare(value2);
      else result = value1 < value2 ? -1 : value1 > value2 ? 1 : 0;

      return (event.order ?? 1) * result;
    });
  }
  async addNew() {
    await this.router.navigate(['/customer/add-new']);
  }
}

